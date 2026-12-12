// scripts/supabase-anon-check.mjs
// Checks that the public (publishable) key can NOT read or change the tables from
// supabase/migrations/0001_init.sql, while the server (secret) key can.
// Run from the repo root: node scripts/supabase-anon-check.mjs
//
// Needs in .env.local (or the environment):
//   SUPABASE_URL                    project URL (same variable the app uses)
//   SUPABASE_TEST_PUBLISHABLE_KEY   sb_publishable_... (temporary, for this test only; not used by the app)
//   SUPABASE_SERVICE_ROLE_KEY       sb_secret_...      (control: proves the tables exist)
//
// Safe by design: never prints keys or row data, never inserts. The write checks use a filter
// that matches no row (nil uuid), so nothing changes even if access were wrongly open.

import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

// --- load .env.local then .env, like Next.js (simple parser, no dependencies) --
function loadEnv(file) {
    if (!existsSync(file)) return;
    for (const line of readFileSync(file, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
        const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
        if (!m || line.trim().startsWith("#")) continue;
        let val = m[2];
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        if (!(m[1] in process.env)) process.env[m[1]] = val;
    }
}
loadEnv(".env.local");
loadEnv(".env");

const URL = process.env.SUPABASE_URL;
const PUBLISHABLE = process.env.SUPABASE_TEST_PUBLISHABLE_KEY;
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;

const missing = [
    !URL && "SUPABASE_URL",
    !PUBLISHABLE && "SUPABASE_TEST_PUBLISHABLE_KEY",
    !SECRET && "SUPABASE_SERVICE_ROLE_KEY",
].filter(Boolean);
if (missing.length) {
    console.error(`Missing in .env.local / .env: ${missing.join(", ")}`);
    process.exit(1);
}
// Key-type checks by prefix only (values are never printed).
if (!PUBLISHABLE.startsWith("sb_publishable_")) {
    console.error("SUPABASE_TEST_PUBLISHABLE_KEY is not an sb_publishable_ key.");
    process.exit(1);
}
if (!SECRET.startsWith("sb_secret_")) {
    console.error("SUPABASE_SERVICE_ROLE_KEY is not an sb_secret_ key.");
    process.exit(1);
}

const TABLES = ["strategy_calls", "review_tokens", "review_submissions"];
const NIL = "00000000-0000-0000-0000-000000000000";
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const pub = createClient(URL, PUBLISHABLE, opts);
const admin = createClient(URL, SECRET, opts);

// "Not found" errors mean the table isn't there: the test can't conclude anything.
const isMissingTable = (e) => e && (e.code === "42P01" || e.code === "PGRST205");
const describe = (e) => (e ? `${e.code || "error"}` : "no error");

let failures = 0;
let inconclusive = 0;

for (const table of TABLES) {
    console.log(`\n${table}`);

    // Control: the secret key must see the table (count only, no rows returned).
    // A count-only (HEAD) request has no error body, so also treat a 4xx/5xx status or a missing
    // count as failure; otherwise a missing table would look like "ok" and give a false PASS.
    const control = await admin.from(table).select("id", { count: "exact", head: true });
    if (control.error || control.status >= 400 || typeof control.count !== "number") {
        inconclusive++;
        const why = control.error && !isMissingTable(control.error)
            ? "secret key cannot read"
            : "no count returned: table missing? apply the migration first";
        console.log(`  control (secret key): ${control.error ? describe(control.error) : `HTTP ${control.status}`}  -> INCONCLUSIVE (${why})`);
        continue;
    }
    console.log(`  control (secret key): ok, ${control.count} row(s)`);

    // Read with the publishable key: must fail or return nothing.
    const read = await pub.from(table).select("id").limit(1);
    if (isMissingTable(read.error)) {
        inconclusive++;
        console.log(`  read   (publishable): ${describe(read.error)} (table not visible)  -> INCONCLUSIVE`);
    } else if (read.error) {
        console.log(`  read   (publishable): blocked (${describe(read.error)})  -> PASS`);
    } else if ((read.data || []).length === 0) {
        console.log(`  read   (publishable): 0 rows returned${control.count ? " while the table has rows" : " (table is empty, so this only proves no error)"}  -> ${control.count ? "PASS" : "PASS (weak)"}`);
    } else {
        failures++;
        console.log("  read   (publishable): rows returned  -> FAIL");
    }

    // Writes with the publishable key, filtered to a row that cannot exist.
    for (const [label, run] of [
        ["update", () => pub.from(table).update({ id: NIL }).eq("id", NIL).select("id")],
        ["delete", () => pub.from(table).delete().eq("id", NIL).select("id")],
    ]) {
        const res = await run();
        if (isMissingTable(res.error)) {
            inconclusive++;
            console.log(`  ${label.padEnd(6)} (publishable): ${describe(res.error)} (table not visible)  -> INCONCLUSIVE`);
        } else if (res.error) {
            console.log(`  ${label.padEnd(6)} (publishable): blocked (${describe(res.error)})  -> PASS`);
        } else {
            failures++;
            console.log(`  ${label.padEnd(6)} (publishable): allowed (matched no rows, nothing changed)  -> FAIL: grants are open`);
        }
    }
}

console.log("\n=== SUMMARY ===");
console.log(`failures: ${failures}, inconclusive checks: ${inconclusive}`);
// exitCode, not process.exit(): exiting with fetch sockets still open crashes Node on Windows.
process.exitCode = failures ? 2 : inconclusive ? 3 : 0;
