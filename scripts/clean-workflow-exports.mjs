#!/usr/bin/env node
// Normalises `n8n export:workflow` output before it is committed. An export carries
// fields that belong to one n8n instance or to its runtime state: project sharing
// and creator ids, version ids, and static data (the request workflow keeps the
// event ids it has seen there). Only the portable definition is kept.
//
//   node scripts/clean-workflow-exports.mjs <exported.json>... --out n8n/workflows

import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const PORTABLE_FIELDS = ["id", "name", "nodes", "connections", "settings", "pinData", "tags"];
const OUTPUT_NAMES = {
  lendloopRequest1: "request-notification.json",
  lendloopOverdue1: "overdue-reminders.json",
  lendloopErrorWf1: "error-handler.json",
};

function parseArguments(argv) {
  const outIndex = argv.indexOf("--out");
  if (outIndex === -1 || !argv[outIndex + 1]) throw new Error("Pass --out <directory>.");
  return {
    inputs: argv.filter((_, index) => index !== outIndex && index !== outIndex + 1),
    outDir: argv[outIndex + 1],
  };
}

function toPortableWorkflow(exported) {
  const workflow = Array.isArray(exported) ? exported[0] : exported;
  const portable = Object.fromEntries(PORTABLE_FIELDS.map((field) => [field, workflow[field]]));
  return { ...portable, active: false, pinData: {} };
}

const { inputs, outDir } = parseArguments(process.argv.slice(2));
for (const input of inputs) {
  const workflow = toPortableWorkflow(JSON.parse(readFileSync(input, "utf8")));
  const outputName = OUTPUT_NAMES[workflow.id] ?? basename(input);
  writeFileSync(join(outDir, outputName), `${JSON.stringify(workflow, null, 2)}\n`);
  console.log(`${input} → ${join(outDir, outputName)}`);
}
