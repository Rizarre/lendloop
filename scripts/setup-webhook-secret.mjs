#!/usr/bin/env node
// Creates the one shared HMAC secret and installs it in the two places that need it,
// without printing it, without a shell history entry and without writing it to the repo:
//   1. the Convex deployment, as LENDLOOP_WEBHOOK_SECRET (piped to `convex env set` on stdin)
//   2. n8n's credential store, as the "LendLoop webhook secret" credential (encrypted by n8n)
// Run it from the repository root with `npx convex dev` configured and `docker compose up -d` running.
// Running it again rotates the secret on both sides.

import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const SECRET_BYTES = 32;
const CREDENTIAL = { id: "lendloopHmacCred", name: "LendLoop webhook secret", type: "crypto" };
const CONTAINER_FILE = "/tmp/lendloop-credential.json";

// The credential file exists inside the container only for the length of the import.
const IMPORT_IN_CONTAINER = [
  "umask 077",
  `cat > ${CONTAINER_FILE}`,
  `n8n import:credentials --input=${CONTAINER_FILE}`,
].join(" && ");
const IMPORT_AND_CLEAN_UP = `${IMPORT_IN_CONTAINER}; status=$?; rm -f ${CONTAINER_FILE}; exit $status`;

function runWithInput(description, command, args, input) {
  const result = spawnSync(command, args, { input, stdio: ["pipe", "inherit", "inherit"] });
  if (result.status !== 0) {
    console.error(`Failed to ${description}. Nothing was printed; fix the error above and run this again.`);
    process.exit(result.status ?? 1);
  }
}

const secret = randomBytes(SECRET_BYTES).toString("hex");
const credentialFile = JSON.stringify([{ ...CREDENTIAL, data: { hmacSecret: secret } }]);

runWithInput(
  "set LENDLOOP_WEBHOOK_SECRET on Convex",
  "npx",
  ["convex", "env", "set", "LENDLOOP_WEBHOOK_SECRET"],
  secret,
);
runWithInput(
  "import the n8n credential",
  "docker",
  ["compose", "exec", "-T", "n8n", "sh", "-c", IMPORT_AND_CLEAN_UP],
  credentialFile,
);

console.log(
  `Shared webhook secret installed in Convex and in the n8n credential "${CREDENTIAL.name}" (value not shown).`,
);
