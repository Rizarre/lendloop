#!/usr/bin/env node
// Fails if an exported workflow looks like it carries a secret. Run before committing
// a new export (it also runs in `npm run check`). It looks for long hex or base64
// strings, private keys, bearer tokens and credential `data` blocks; credential
// references (id + name) are expected and allowed.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const WORKFLOW_DIR = "n8n/workflows";
const SUSPICIOUS_PATTERNS = [
  { name: "long hex string (looks like a key or HMAC secret)", pattern: /\b[0-9a-f]{32,}\b/i },
  { name: "long base64 string", pattern: /[A-Za-z0-9+/]{40,}={0,2}/ },
  { name: "private key", pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: "bearer token", pattern: /Bearer\s+[A-Za-z0-9._-]{16,}/ },
  { name: "Clerk or Stripe style key", pattern: /\b(sk|pk|rk)_(live|test)_[A-Za-z0-9]{10,}/ },
  { name: "embedded credential data", pattern: /"(hmacSecret|password|apiKey|accessToken)"\s*:/ },
];

function findProblems(file) {
  const text = readFileSync(file, "utf8");
  return SUSPICIOUS_PATTERNS.filter(({ pattern }) => pattern.test(text)).map(({ name }) => `${file}: ${name}`);
}

const files = readdirSync(WORKFLOW_DIR)
  .filter((name) => name.endsWith(".json"))
  .map((name) => join(WORKFLOW_DIR, name));
const problems = files.flatMap(findProblems);
if (problems.length > 0) {
  console.error(`Possible secrets in exported workflows:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`Checked ${files.length} workflow files: no secrets found.`);
