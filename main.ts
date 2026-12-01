// SPDX-License-Identifier: MIT
// Tiny Robot Coffee Buddy Art Jam — entry program.
//
// Writes one square PNG of a tiny robot buddy holding a cup of coffee to
// /output/entry.png. The artwork itself is a raster image bundled with this
// repository (assets/robot-coffee-buddy.png); this program copies it into
// place and verifies it against the competition gate before finishing:
//   - a whole, valid PNG (signature + IHDR checked)
//   - exactly 1024 x 1024 pixels
//   - at most 1 MiB (1,048,576 bytes)
//
// The program runs with no network and no dependencies, using only the
// Node.js standard library, so it works in the grading sandbox.

import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.png");
const MAX_BYTES = 1_048_576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

// PNG file signature (8 bytes) — a whole PNG must start with these.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// The bundled artwork lives next to this file in the repository, so resolve
// it relative to main.ts itself rather than the working directory.
const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "assets", "robot-coffee-buddy.png");

let bytes: Buffer;
try {
  bytes = readFileSync(sourcePath);
} catch {
  fail(`bundled artwork not found at ${sourcePath}`);
}

// 1. Whole PNG: signature, then an IHDR chunk whose width/height we read.
if (bytes.length < 33 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  fail("bundled artwork is not a valid PNG (bad signature)");
}
if (bytes.toString("ascii", 12, 16) !== "IHDR") {
  fail("bundled artwork is not a valid PNG (missing IHDR chunk)");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(`artwork is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
}
if (bytes.length > MAX_BYTES) {
  fail(`artwork is ${bytes.length} bytes, over the 1 MiB limit`);
}

// 2. Write it to /output/entry.png.
mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(sourcePath, OUTPUT_FILE);
} catch {
  // Fall back to writing the bytes we already hold in memory.
  writeFileSync(OUTPUT_FILE, bytes);
}

// 3. Re-read what landed and confirm it is the same valid image.
const written = readFileSync(OUTPUT_FILE);
if (!written.equals(bytes)) {
  fail("output file differs from the bundled artwork");
}
const writtenStat = statSync(OUTPUT_FILE);
console.log(
  `wrote ${OUTPUT_FILE}: PNG ${width}x${height}, ${writtenStat.size} bytes (limit ${MAX_BYTES})`,
);
