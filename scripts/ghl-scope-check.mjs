// scripts/ghl-scope-check.mjs
// Checks whether the HighLevel token can READ and WRITE custom fields.
// Creates one test field, reads it back, deletes it, confirms it's gone.
// Never prints the token.

import { readFileSync, existsSync } from "node:fs";

// --- load .env.local (simple parser, no dependencies) -----------------------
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

const result = { read: "not tested", write: "not tested", delete: "not tested" };

async function call(method, path, body) {
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch { /* empty body */ }
    return { status: res.status, ok: res.ok, data };
}

function scopeHint(status, scope) {
    if (status === 401 || status === 403) {
        console.log(`   -> ${status}: the token probably lacks the "${scope}" scope (not a code bug).`);
    }
}

async function listFields() {
    const r = await call("GET", `/locations/${LOCATION}/customFields?model=opportunity`);
    const fields = r.data?.customFields || [];
    return { ...r, fields };
}

function summary() {
    console.log("\n=== SUMMARY ===");
    console.log(`Read scope:   ${result.read}`);
    console.log(`Write scope:  ${result.write}`);
    console.log(`Delete:       ${result.delete}`);
}

(async () => {
    // 1. READ
    console.log("1. READ  GET custom fields (model=opportunity)");
    const first = await listFields();
    console.log(`   status ${first.status}`);
    if (!first.ok) {
        scopeHint(first.status, "locations/customFields.readonly");
        result.read = `MISSING (status ${first.status})`;
        return summary();
    }
    result.read = "OK";
    console.log(`   ${first.fields.length} opportunity custom field(s) exist`);

    // 2. WRITE
    console.log("2. WRITE POST test field");
    const created = await call("POST", `/locations/${LOCATION}/customFields`, {
        name: "ZZ Scope Test - delete me",
        dataType: "TEXT",
        model: "opportunity",
    });
    console.log(`   status ${created.status}`);
    const id = created.data?.customField?.id || created.data?.id;
    if (!created.ok || !id) {
        scopeHint(created.status, "locations/customFields.write");
        result.write = `MISSING (status ${created.status})`;
        if (created.data?.message) console.log(`   message: ${created.data.message}`);
        return summary();
    }
    result.write = "OK";
    console.log(`   created field id ${id}`);

    // 3. READ BACK
    console.log("3. READ BACK");
    const second = await listFields();
    const found = second.fields.some((f) => f.id === id);
    console.log(`   status ${second.status}, test field ${found ? "found" : "NOT found"}`);

    // 4. CLEAN UP
    console.log("4. CLEAN UP DELETE test field");
    const del = await call("DELETE", `/locations/${LOCATION}/customFields/${id}`);
    console.log(`   status ${del.status}`);
    if (!del.ok) {
        result.delete = `FAILED (status ${del.status})`;
        console.log(`   !!! Test field NOT deleted, id = ${id}. Delete it manually in HighLevel: Settings > Custom Fields ("ZZ Scope Test - delete me").`);
        return summary();
    }

    // 5. CONFIRM
    console.log("5. CONFIRM deleted");
    const third = await listFields();
    const stillThere = third.fields.some((f) => f.id === id);
    if (stillThere) {
        result.delete = "DELETE returned OK but field still listed";
        console.log(`   !!! Field ${id} still listed. Check HighLevel: Settings > Custom Fields.`);
    } else {
        result.delete = "OK";
        console.log("   test field gone");
    }

    summary();
})().catch((err) => {
    console.error("Unexpected error:", err.message);
    summary();
    process.exit(1);
});