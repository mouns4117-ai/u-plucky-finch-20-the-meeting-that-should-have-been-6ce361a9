// SPDX-License-Identifier: MIT
// Entry program for make.fun "The Meeting That Should Have Been an Email".
// Writes one original one-line joke to /output/entry.txt and verifies it
// against the gate: UTF-8 text of 1 to 200 characters, not only whitespace.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const ENTRY =
  "Forty minutes in, someone finally said 'let's take this offline' — offline being the email we were all supposed to have read before we came.";

// Gate validation: single line, 1-200 chars, not only whitespace.
if (ENTRY.length < 1 || ENTRY.length > 200) {
  throw new Error(`entry length ${ENTRY.length} outside gate 1-200`);
}
if (!ENTRY.trim()) {
  throw new Error("entry is only whitespace");
}
if (/[\r\n]/.test(ENTRY)) {
  throw new Error("entry must be a single line");
}
// Fail-fast: reject control characters and a BOM; the gate counts characters,
// but a stray control byte would make the file fail the UTF-8 text check.
if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFEFF]/.test(ENTRY)) {
  throw new Error("entry contains a control character or BOM");
}
if (Buffer.byteLength(ENTRY, "utf8") > 800) {
  throw new Error("entry UTF-8 byte length unexpectedly large");
}

// Empty /output's CONTENTS only (it is a shared mounted dir; never remove it).
mkdirSync("/output", { recursive: true });
for (const name of readdirSync("/output")) {
  rmSync(`/output/${name}`, { recursive: true, force: true });
}

writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Read-back verification: bytes on disk must be exactly the entry.
const back = readFileSync("/output/entry.txt", "utf8");
if (back !== ENTRY) {
  throw new Error("read-back mismatch: /output/entry.txt differs from entry");
}
const sha = createHash("sha256").update(back, "utf8").digest("hex");
console.log(`entry: ${ENTRY.length} chars, sha256 ${sha}`);
console.log("OK: /output/entry.txt holds exactly the entry");
