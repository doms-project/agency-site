// scripts/ghl-create-audit-fields.mjs
// Sets up the HighLevel custom fields for the free audit form (/audit).
//
//   node scripts/ghl-create-audit-fields.mjs            DRY RUN: lists existing fields + the plan, changes nothing
//   node scripts/ghl-create-audit-fields.mjs --apply    creates/renames the fields, verifies, writes lib/ghlAuditFields.json
//
// Every field gets a stable "web_form_audit_" key but a clean display name, in three steps:
//   1. CREATE  POST with the long name "Web_Form_Audit_<Field>", so HighLevel generates the key
//              <model>.web_form_audit_<field> (e.g. opportunity.web_form_audit_industry);
//   2. RENAME  PUT with only the clean display name ("Industry"); the key stays as generated;
//   3. VERIFY  read every field back: key still web_form_audit_..., name is the clean one.
// Fields are matched by fieldKey, never by name, so running it again never creates duplicates: a field
// with the right key and the old long name is only renamed. If HighLevel generates or changes a key
// that is not the expected one, the script stops, reports it and does not write lib/ghlAuditFields.json.
//
// Type rules (lib/ghlAudit.js formats values to match):
//   - every choice field (dropdown/radio) is TEXT and holds the exact label shown on the form;
//     SINGLE_OPTIONS / MULTIPLE_OPTIONS are never used;
//   - NUMERICAL only for a true single number (none here: ranges such as leads per month stay TEXT);
//   - multiple answers are saved as TEXT joined with " | ";
//   - Notes is LARGE_TEXT; Submitted at is TEXT in ISO 8601 UTC; URLs, UTMs, referrer, consent are TEXT.
// The create API has no folder option: move the fields into a folder in HighLevel afterwards.
// Same base URL, Version header and .env.local loading as scripts/ghl-scope-check.mjs. Never prints the token.

import { readFileSync, writeFileSync, existsSync } from "node:fs";

// --- load .env.local (same simple parser as ghl-scope-check.mjs) -------------
function loadEnv(file) {
    if (!existsSync(file)) return;
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (!m || line.trim().startsWith("#")) continue;
        let val = m[2];
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        if (!(m[1] in process.env)) process.env[m[1]] = val;
    }
}
loadEnv(".env.local");

const TOKEN = process.env.GHL_API_KEY;
const LOCATION = process.env.GHL_LOCATION_ID;
const BASE = (process.env.GHL_API_URL || "https://services.leadconnectorhq.com").replace(/\/+$/, "");
const VERSION = "2021-07-28";
const APPLY = process.argv.includes("--apply");
const OUT_FILE = "lib/ghlAuditFields.json";

if (!TOKEN || !LOCATION) {
    console.error("Missing GHL_API_KEY or GHL_LOCATION_ID in .env.local (try: vercel env pull .env.local).");
    process.exit(1);
}

const headers = {
    Authorization: `Bearer ${TOKEN}`,
    Version: VERSION,
    Accept: "application/json",
    "Content-Type": "application/json",
};

// --- the fields --------------------------------------------------------------
// key: internal name used in lib/ghlAudit.js and lib/ghlAuditFields.json.
// field: suffix of the create name "Web_Form_Audit_<field>"; HighLevel lowercases it into the key.
// display: the clean name set in step 2.
const CREATE_PREFIX = "Web_Form_Audit_";
const KEY_PREFIX = "web_form_audit_";
const PLAN = [
    // OPPORTUNITY
    { key: "industry", field: "Industry", display: "Industry", model: "opportunity", dataType: "TEXT" },
    { key: "revenue", field: "Revenue_Band", display: "Revenue Band", model: "opportunity", dataType: "TEXT" },
    { key: "leads", field: "Leads_Per_Month", display: "Leads Per Month", model: "opportunity", dataType: "TEXT" },
    { key: "source", field: "Current_Lead_Source", display: "Current Lead Source", model: "opportunity", dataType: "TEXT" },
    { key: "budget", field: "Marketing_Budget", display: "Marketing Budget", model: "opportunity", dataType: "TEXT" },
    { key: "goal", field: "Growth_Goal", display: "Growth Goal", model: "opportunity", dataType: "TEXT" },
    { key: "timeline", field: "Start_Timeline", display: "Start Timeline", model: "opportunity", dataType: "TEXT" },
    { key: "plan", field: "Plan_Interest", display: "Plan Interest", model: "opportunity", dataType: "TEXT" },
    { key: "notes", field: "Notes", display: "Audit Notes", model: "opportunity", dataType: "LARGE_TEXT" },
    { key: "landingUrl", field: "Landing_URL", display: "Landing URL", model: "opportunity", dataType: "TEXT" },
    { key: "utm_source", field: "UTM_Source", display: "UTM Source", model: "opportunity", dataType: "TEXT" },
    { key: "utm_medium", field: "UTM_Medium", display: "UTM Medium", model: "opportunity", dataType: "TEXT" },
    { key: "utm_campaign", field: "UTM_Campaign", display: "UTM Campaign", model: "opportunity", dataType: "TEXT" },
    { key: "utm_term", field: "UTM_Term", display: "UTM Term", model: "opportunity", dataType: "TEXT" },
    { key: "utm_content", field: "UTM_Content", display: "UTM Content", model: "opportunity", dataType: "TEXT" },
    { key: "referrer", field: "Referrer", display: "Referrer", model: "opportunity", dataType: "TEXT" },
    { key: "submittedAt", field: "Submitted_At", display: "Submitted At", model: "opportunity", dataType: "TEXT" },
    // CONTACT
    { key: "contactPermission", field: "Contact_Permission", display: "Contact Permission", model: "contact", dataType: "TEXT" },
    { key: "consentVersion", field: "Consent_Version", display: "Consent Version", model: "contact", dataType: "TEXT" },
].map((f) => ({
    ...f,
    createName: `${CREATE_PREFIX}${f.field}`,
    expectedKey: `${f.model}.${KEY_PREFIX}${f.field.toLowerCase()}`,
}));

async function call(method, path, body) {
    const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    let data = null;
    try { data = await res.json(); } catch { /* empty body */ }
    return { status: res.status, ok: res.ok, data };
}

const pad = (s, n) => String(s ?? "").slice(0, n).padEnd(n);
const reason = (r) => `status ${r.status}${r.data?.message ? ` (${[].concat(r.data.message).join("; ")})` : ""}`;
const fieldPath = (id) => `/locations/${encodeURIComponent(LOCATION)}/customFields/${encodeURIComponent(id)}`;
const pause = () => new Promise((res) => setTimeout(res, 250));

// Model from the API, or from the key prefix ("contact.xxx") if the API leaves it out.
const modelOf = (f) => f.model || (String(f.fieldKey || "").includes(".") ? String(f.fieldKey).split(".")[0] : "?");

// The key as "<model>.<key>", whether HighLevel returns it with or without the model prefix.
function fullKey(f, model = modelOf(f)) {
    const key = String(f.fieldKey || "").trim().toLowerCase();
    if (!key) return "";
    return key.includes(".") ? key : `${model}.${key}`;
}

async function listFields() {
    const r = await call("GET", `/locations/${encodeURIComponent(LOCATION)}/customFields?model=all`);
    if (!r.ok) {
        console.error(`GET customFields failed: ${reason(r)}`);
        if (r.status === 401 || r.status === 403) console.error("The token probably lacks the locations/customFields.readonly scope.");
        process.exit(1);
    }
    return (r.data?.customFields || []).map((f) => ({
        id: f.id, name: f.name, model: modelOf(f), dataType: f.dataType, fieldKey: f.fieldKey, key: fullKey(f),
    }));
}

// CREATE / EXISTS / RENAME / CONFLICT for one field, matched by key only (never by name).
function decide(field, existing) {
    const matches = existing.filter((f) => f.key === field.expectedKey);
    // Another field of the same model already shows the clean name (with another key): HighLevel may refuse the rename.
    const notes = existing
        .filter((f) => f.model === field.model && f.key !== field.expectedKey && String(f.name || "").trim() === field.display)
        .map((f) => `another ${f.model} field is already named "${f.name}" (${f.id}, key ${f.fieldKey}); the rename may be refused`);

    if (matches.length > 1) {
        return { action: "CONFLICT", notes, why: `${matches.length} fields have this key (${matches.map((f) => f.id).join(", ")}): remove the extra ones in HighLevel` };
    }
    if (matches.length === 1) {
        const f = matches[0];
        if (f.dataType !== field.dataType) {
            return { action: "CONFLICT", match: f, notes, why: `${f.id} exists as ${f.dataType}, expected ${field.dataType}: fix it in HighLevel` };
        }
        if (f.name === field.display) return { action: "EXISTS", match: f, notes };
        return { action: "RENAME", match: f, notes };
    }
    return { action: "CREATE", notes };
}

function stop(message) {
    console.log(`\nSTOPPED: ${message}`);
    console.log(`${OUT_FILE} was NOT written. Fix this in HighLevel (Settings > Custom Fields), then run the dry run again.`);
    process.exit(1);
}

(async () => {
    console.log(APPLY ? "MODE: APPLY (creates and renames fields)\n" : "MODE: DRY RUN (nothing is changed; add --apply to create/rename)\n");

    // Existing fields
    const existing = await listFields();
    const byModel = existing.reduce((acc, f) => ((acc[f.model] = (acc[f.model] || 0) + 1), acc), {});
    console.log(`EXISTING CUSTOM FIELDS: ${existing.length} (${Object.entries(byModel).map(([m, n]) => `${m}: ${n}`).join(", ")})`);
    console.log(`${pad("NAME", 44)} ${pad("MODEL", 12)} ${pad("DATATYPE", 18)} ${pad("ID", 24)} FIELDKEY`);
    for (const f of [...existing].sort((a, b) => (a.model + a.name).localeCompare(b.model + b.name))) {
        console.log(`${pad(f.name, 44)} ${pad(f.model, 12)} ${pad(f.dataType, 18)} ${pad(f.id, 24)} ${f.fieldKey || ""}`);
    }

    // Plan
    console.log(`\nPLAN (${PLAN.length} audit fields, matched by key)`);
    console.log(`${pad("ACTION", 8)} ${pad("EXPECTED KEY", 52)} ${pad("DISPLAY NAME", 22)} DETAILS`);
    const decisions = PLAN.map((field) => ({ field, ...decide(field, existing) }));
    for (const d of decisions) {
        const f = d.field;
        const details =
            d.action === "CREATE" ? `${f.dataType}, created as "${f.createName}" then renamed`
            : d.action === "RENAME" ? `${d.match.id}: "${d.match.name}" -> "${f.display}"`
            : d.action === "EXISTS" ? `${d.match.id}, nothing to do`
            : d.why;
        console.log(`${pad(d.action, 8)} ${pad(f.expectedKey, 52)} ${pad(f.display, 22)} ${details}`);
        for (const note of d.notes) console.log(`         note: ${note}`);
    }
    const counts = decisions.reduce((acc, d) => ((acc[d.action] = (acc[d.action] || 0) + 1), acc), {});
    console.log(`\n${counts.CREATE || 0} create, ${counts.RENAME || 0} rename, ${counts.EXISTS || 0} exists, ${counts.CONFLICT || 0} conflict`);

    if (counts.CONFLICT) {
        if (APPLY) stop("resolve the CONFLICT lines above first; nothing was changed.");
        console.log("\nResolve the CONFLICT lines above in HighLevel before running --apply.");
        process.exitCode = 1;
        return;
    }
    if (!APPLY) {
        console.log("\nDry run only. To create/rename the fields and write lib/ghlAuditFields.json:");
        console.log("  node scripts/ghl-create-audit-fields.mjs --apply");
        return;
    }

    // 1. CREATE with the long name; check the generated key before creating the next one.
    for (const d of decisions.filter((d) => d.action === "CREATE")) {
        const f = d.field;
        const r = await call("POST", `/locations/${encodeURIComponent(LOCATION)}/customFields`, {
            name: f.createName,
            dataType: f.dataType,
            model: f.model,
        });
        const created = r.data?.customField || r.data;
        if (!r.ok || !created?.id) {
            if (r.status === 401 || r.status === 403) console.log("   the token probably lacks the locations/customFields.write scope");
            stop(`creating "${f.createName}" failed: ${reason(r)}.`);
        }
        const key = fullKey(created, f.model);
        console.log(`CREATED  ${pad(f.createName, 40)} ${created.id}  key ${created.fieldKey}`);
        if (key !== f.expectedKey) {
            stop(`HighLevel generated key "${created.fieldKey}" for "${f.createName}" (id ${created.id}), expected "${f.expectedKey}". The field was created; delete it in HighLevel before running again.`);
        }
        d.match = { id: created.id, name: created.name || f.createName, fieldKey: created.fieldKey, key };
        d.created = true;
        await pause();
    }

    // 2. RENAME to the clean display name (only the name is sent).
    for (const d of decisions.filter((d) => d.action === "CREATE" || d.action === "RENAME")) {
        const f = d.field;
        const r = await call("PUT", fieldPath(d.match.id), { name: f.display });
        if (!r.ok) stop(`renaming ${d.match.id} (${f.expectedKey}) to "${f.display}" failed: ${reason(r)}. Run --apply again after fixing it; the field is matched by key, so it will not be created twice.`);
        const updated = r.data?.customField || r.data || {};
        if (updated.fieldKey && fullKey(updated, f.model) !== f.expectedKey) {
            stop(`renaming ${d.match.id} changed its key to "${updated.fieldKey}" (expected "${f.expectedKey}").`);
        }
        console.log(`RENAMED  ${pad(f.expectedKey, 52)} -> "${f.display}"`);
        await pause();
    }

    // 3. VERIFY: read every field back by id; the keys must be unchanged.
    const after = await listFields();
    const byId = new Map(after.map((f) => [f.id, f]));
    const keyProblems = [];
    const nameProblems = [];
    const fields = {};
    for (const d of decisions) {
        const f = d.field;
        const got = byId.get(d.match.id);
        if (!got) { keyProblems.push(`${f.expectedKey}: field ${d.match.id} not found when reading back`); continue; }
        if (got.key !== f.expectedKey || !got.key.split(".").pop().startsWith(KEY_PREFIX)) {
            keyProblems.push(`${d.match.id}: key is "${got.fieldKey}", expected "${f.expectedKey}"`);
            continue;
        }
        if (got.name !== f.display) nameProblems.push(`${f.expectedKey}: name is "${got.name}", expected "${f.display}"`);
        fields[f.key] = { id: got.id, fieldKey: got.fieldKey, name: got.name, model: got.model, dataType: got.dataType };
    }
    if (keyProblems.length) stop(`key check failed:\n  ${keyProblems.join("\n  ")}`);

    // Mapping used by lib/ghlAudit.js, keyed by internal name (ids and keys only: nothing secret).
    writeFileSync(OUT_FILE, JSON.stringify({ locationId: LOCATION, generatedAt: new Date().toISOString(), fields }, null, 2) + "\n");
    console.log(`\nVERIFIED keys of ${Object.keys(fields).length}/${PLAN.length} fields; WROTE ${OUT_FILE}`);
    console.log(`${pad("INTERNAL", 18)} ${pad("DISPLAY NAME", 22)} ${pad("MODEL", 12)} ${pad("DATATYPE", 11)} ${pad("ID", 24)} ${pad("FIELDKEY", 50)} STEP`);
    for (const d of decisions) {
        const f = fields[d.field.key];
        const step = d.created ? "created+renamed" : d.action === "RENAME" ? "renamed" : "exists";
        console.log(`${pad(d.field.key, 18)} ${pad(f.name, 22)} ${pad(f.model, 12)} ${pad(f.dataType, 11)} ${pad(f.id, 24)} ${pad(f.fieldKey, 50)} ${step}`);
    }
    if (nameProblems.length) {
        console.log(`\nNAME CHECK: ${nameProblems.length} field(s) do not show the clean name yet (keys are fine, mapping written):`);
        for (const p of nameProblems) console.log(`  ${p}`);
        console.log("Run --apply again to retry the rename.");
        process.exitCode = 1;
    }
})().catch((err) => {
    console.error("Unexpected error:", err.message);
    process.exit(1);
});
