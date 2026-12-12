// scripts/ghl-move-audit-fields-to-folder.mjs
// Moves the web_form_audit_* custom fields into folders:
//   opportunity fields -> "Website Audit Form" (created if missing)
//   contact fields     -> existing "Contact" folder (never created)
// Usage:
//   node scripts/ghl-move-audit-fields-to-folder.mjs            (dry run)
//   node scripts/ghl-move-audit-fields-to-folder.mjs --apply
// Optional overrides:
//   --opp-folder "<name>"  --contact-folder "<name>"
//   --opp-folder-id <id>   --contact-folder-id <id>
// Never prints the token.

import { readFileSync, existsSync } from "node:fs";

// ---------- env ----------
function loadEnv(file) {
    if (!existsSync(file)) return;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
        if (line.trim().startsWith("#")) continue;
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (!m) continue;
        let v = m[2];
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
        if (!(m[1] in process.env)) process.env[m[1]] = v;
    }
}
loadEnv(".env.local");

const TOKEN = process.env.GHL_API_KEY;
const LOCATION = process.env.GHL_LOCATION_ID;
const BASE = (process.env.GHL_API_URL || "https://services.leadconnectorhq.com").replace(/\/+$/, "");
const VERSION = "2021-07-28";
if (!TOKEN || !LOCATION) { console.error("Missing GHL_API_KEY or GHL_LOCATION_ID in .env.local"); process.exit(1); }

// ---------- args ----------
const args = process.argv.slice(2);
const getArg = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const APPLY = args.includes("--apply");

const FOLDER_NAMES = {
    opportunity: getArg("--opp-folder") || "Website Audit Form",
    contact: getArg("--contact-folder") || "Contact",
};
// Only the opportunity folder may be created; the contact folder must already exist.
const MAY_CREATE = { opportunity: true, contact: false };
const FIXED_FOLDER = { opportunity: getArg("--opp-folder-id"), contact: getArg("--contact-folder-id") };

// ---------- http ----------
async function call(method, path, body) {
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers: { Authorization: `Bearer ${TOKEN}`, Version: VERSION, Accept: "application/json", "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
    });
    let data = null; try { data = await res.json(); } catch { }
    return { ok: res.ok, status: res.status, data };
}
const msg = (d) => (d && (Array.isArray(d.message) ? d.message.join("; ") : d.message)) || "";

// ---------- read fields (location API includes parentId on each field) ----------
async function listLocationFields() {
    const r = await call("GET", `/locations/${LOCATION}/customFields?model=all`);
    if (!r.ok) throw new Error(`GET customFields failed: ${r.status} ${msg(r.data)}`);
    return r.data?.customFields || [];
}

// ---------- folders ----------
async function listFolders(objectKey) {
    const r = await call("GET", `/custom-fields/object-key/${objectKey}?locationId=${LOCATION}`);
    if (!r.ok) return { ok: false, status: r.status, message: msg(r.data), folders: [] };
    return { ok: true, folders: r.data?.folders || [] };
}
async function createFolder(objectKey, name) {
    return call("POST", `/custom-fields/folder`, { objectKey, name, locationId: LOCATION });
}

// ---------- move ----------
async function moveField(field, folderId) {
    const attempts = [
        { label: "PUT /custom-fields/{id}", method: "PUT", path: `/custom-fields/${field.id}`, body: { locationId: LOCATION, name: field.name, parentId: folderId } },
        { label: "PUT /locations/{loc}/customFields/{id}", method: "PUT", path: `/locations/${LOCATION}/customFields/${field.id}`, body: { name: field.name, model: field.model, parentId: folderId } },
    ];
    const errors = [];
    for (const a of attempts) {
        const r = await call(a.method, a.path, a.body);
        if (r.ok) return { ok: true, via: a.label };
        errors.push(`${a.label} -> ${r.status} ${msg(r.data)}`);
    }
    return { ok: false, errors };
}

// ---------- main ----------
(async () => {
    console.log(`MODE: ${APPLY ? "APPLY" : "DRY RUN (add --apply to move)"}`);
    console.log(`Folders: opportunity -> "${FOLDER_NAMES.opportunity}" (create if missing), contact -> "${FOLDER_NAMES.contact}" (existing only)\n`);

    // 1. which fields
    const all = await listLocationFields();
    const mapIds = new Set();
    if (existsSync("lib/ghlAuditFields.json")) {
        try {
            const map = JSON.parse(readFileSync("lib/ghlAuditFields.json", "utf8"));
            const entries = map.fields ? Object.values(map.fields) : Object.values(map);
            for (const e of entries) if (e && e.id) mapIds.add(e.id);
        } catch { console.log("Could not read lib/ghlAuditFields.json, falling back to key prefix."); }
    }
    const isAudit = (f) => mapIds.has(f.id) || /(^|\.)web_form_audit_/.test(f.fieldKey || "");
    const audit = all.filter(isAudit);
    if (!audit.length) { console.log("No web_form_audit_ fields found. Nothing to do."); return; }

    const byModel = { opportunity: audit.filter((f) => f.model === "opportunity"), contact: audit.filter((f) => f.model === "contact") };
    console.log(`Found ${audit.length} audit fields (opportunity ${byModel.opportunity.length}, contact ${byModel.contact.length}).\n`);

    const summary = [];

    for (const model of ["opportunity", "contact"]) {
        const fields = byModel[model];
        if (!fields.length) continue;
        const folderName = FOLDER_NAMES[model];
        console.log(`=== ${model.toUpperCase()} ===`);

        // 2. folder id
        let folderId = FIXED_FOLDER[model];
        if (folderId) {
            console.log(`Folder: using id from args ${folderId}`);
        } else {
            const lf = await listFolders(model);
            if (!lf.ok) console.log(`  Could not list folders (${lf.status} ${lf.message}).`);
            const found = lf.folders.find((f) => (f.name || "").trim().toLowerCase() === folderName.trim().toLowerCase());
            if (found) {
                folderId = found.id;
                console.log(`Folder: FOUND "${found.name}" (${folderId})`);
            } else if (!MAY_CREATE[model]) {
                console.log(`Folder: "${folderName}" NOT FOUND (not created for ${model}). Skipping ${model} fields.`);
                if (lf.folders.length) console.log(`  Existing folders: ${lf.folders.map((f) => `${f.name} (${f.id})`).join(", ")}`);
                summary.push(`${model}: folder "${folderName}" not found, nothing moved`);
                console.log("");
                continue;
            } else if (!APPLY) {
                console.log(`Folder: CREATE "${folderName}" (dry run, not created)`);
            } else {
                const c = await createFolder(model, folderName);
                folderId = c.data?.id || c.data?.folder?.id;
                if (!c.ok || !folderId) {
                    console.log(`Folder: CREATE FAILED ${c.status} ${msg(c.data)}`);
                    console.log(`  -> Create "${folderName}" in HighLevel, then re-run with --opp-folder-id <id>`);
                    summary.push(`${model}: folder create failed, nothing moved`);
                    console.log("");
                    continue;
                }
                console.log(`Folder: CREATED "${folderName}" (${folderId})`);
            }
        }

        // 3. move
        let moved = 0, already = 0, failed = 0;
        for (const f of fields) {
            if (folderId && f.parentId === folderId) { console.log(`  OK      ${f.name}  (already in folder)`); already++; continue; }
            if (!APPLY) { console.log(`  MOVE    ${f.name}  ${f.fieldKey}  (current parentId: ${f.parentId || "none"})`); continue; }
            const r = await moveField(f, folderId);
            if (r.ok) { console.log(`  MOVED   ${f.name}  via ${r.via}`); moved++; }
            else { console.log(`  FAILED  ${f.name}\n          ${r.errors.join("\n          ")}`); failed++; }
        }

        // 4. verify
        if (APPLY && folderId) {
            const after = (await listLocationFields()).filter((x) => fields.some((f) => f.id === x.id));
            let ok = 0, wrongFolder = 0, keyChanged = 0;
            for (const x of after) {
                const before = fields.find((f) => f.id === x.id);
                if (x.fieldKey !== before.fieldKey) { keyChanged++; console.log(`  !!! KEY CHANGED ${before.fieldKey} -> ${x.fieldKey}`); }
                if (x.parentId === folderId) ok++; else wrongFolder++;
            }
            console.log(`  Verify: ${ok}/${fields.length} in folder, ${wrongFolder} not in folder, ${keyChanged} key changes`);
            summary.push(`${model}: moved ${moved}, already ${already}, failed ${failed}, verified ${ok}/${fields.length}, key changes ${keyChanged}`);
        }
        console.log("");
    }

    if (APPLY) { console.log("=== SUMMARY ==="); summary.forEach((s) => console.log(s)); }
    else console.log("Dry run only. Re-run with --apply to create the opportunity folder (if needed) and move the fields.");
})().catch((e) => { console.error("Error:", e.message); process.exit(1); });