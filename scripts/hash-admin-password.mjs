// scripts/hash-admin-password.mjs
// Prints an ADMIN_PASSWORD_HASH value for the admin login (scrypt, random salt).
//
//   node scripts/hash-admin-password.mjs            -> asks for the password twice (input hidden)
//   <password source> | node scripts/hash-admin-password.mjs   -> reads one line from stdin
//
// The password is never taken from the command line (it would end up in shell history).
// Paste the printed value into Vercel as ADMIN_PASSWORD_HASH (Sensitive). Output format:
//   scrypt:<N>:<r>:<p>:<salt base64url>:<hash base64url>
// Also prints a fresh random value suitable for ADMIN_SESSION_SECRET.

import { scryptSync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline";

const N = 2 ** 15, r = 8, p = 1, KEYLEN = 32, MIN_LENGTH = 12;

function hash(password) {
    const salt = randomBytes(16);
    const derived = scryptSync(password.normalize("NFKC"), salt, KEYLEN, { N, r, p, maxmem: 256 * N * r + 1024 * 1024 });
    return `scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${derived.toString("base64url")}`;
}

function askHidden(question) {
    return new Promise((resolve) => {
        const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        rl._writeToOutput = (s) => { if (s.includes(question)) process.stdout.write(s); };
        rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); resolve(answer); });
    });
}

async function readPipedLine() {
    let data = "";
    for await (const chunk of process.stdin) data += chunk;
    return data.split(/\r?\n/)[0];
}

let password;
if (process.stdin.isTTY) {
    password = await askHidden("Admin password: ");
    const again = await askHidden("Repeat password: ");
    if (password !== again) {
        console.error("Passwords do not match.");
        process.exit(1);
    }
} else {
    password = await readPipedLine();
}

if (!password || password.length < MIN_LENGTH) {
    console.error(`Use at least ${MIN_LENGTH} characters.`);
    process.exit(1);
}
if (password.length > 256) {
    console.error("Use at most 256 characters.");
    process.exit(1);
}

console.log("\nADMIN_PASSWORD_HASH=" + hash(password));
console.log("ADMIN_SESSION_SECRET=" + randomBytes(32).toString("base64url"));
console.log("\nSet both in Vercel (Sensitive). Changing ADMIN_SESSION_SECRET signs out every admin session.");
