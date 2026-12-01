// SPDX-License-Identifier: MIT
// Tiny Robot Coffee Buddy Art Jam — entry program.
//
// Writes one square PNG of a tiny robot buddy holding a cup of coffee to
// <output>/entry.png, where <output> is MAKEFUN_OUTPUT_DIR (defaulting to
// /output, where the program/v1 grader reads it). The artwork itself is a
// raster image bundled with this repository
// (assets/robot-coffee-buddy.png); this program copies it into place and
// verifies it against the competition gate before finishing:
//   - a whole, valid PNG: signature, IHDR with matching CRC, and a
//     complete chunk walk ending in IEND with no trailing garbage
//   - exactly 1024 x 1024 pixels
//   - at most 1 MiB (1,048,576 bytes)
//
// The program runs with no network and no dependencies, using only the
// Node.js standard library, so it works in the grading sandbox.

import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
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

// --- CRC-32 (PNG polynomial 0xedb88320), as the chunk format requires -----
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// --- step 1: load the bundled artwork --------------------------------------
// The bundled artwork lives next to this file in the repository, so resolve
// it relative to main.ts itself rather than the working directory.
function loadArtwork(): { bytes: Buffer; sourcePath: string } {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "assets", "robot-coffee-buddy.png");
  try {
    return { bytes: readFileSync(sourcePath), sourcePath };
  } catch {
    fail(`bundled artwork not found at ${sourcePath}`);
  }
}

// --- step 2: validate the whole PNG, chunk by chunk ------------------------
// Checks the signature, the IHDR chunk (type, dimensions, and CRC), then
// walks every chunk to its end: each chunk must fit inside the file, its
// stored CRC must match the bytes it covers, and the file must end exactly
// on an IEND chunk. Returns the image dimensions.
function validatePng(bytes: Buffer): { width: number; height: number } {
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

  // Walk the chunks: [length:4][type:4][data:length][crc:4], from offset 8.
  let offset = 8;
  let sawIend = false;
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    const dataEnd = offset + 8 + length;
    if (dataEnd + 4 > bytes.length) {
      fail(`PNG chunk ${type} at offset ${offset} runs past the end of the file`);
    }
    const storedCrc = bytes.readUInt32BE(dataEnd);
    const actualCrc = crc32(bytes.subarray(offset + 4, dataEnd));
    if (storedCrc !== actualCrc) {
      fail(`PNG chunk ${type} at offset ${offset} has a bad CRC`);
    }
    offset = dataEnd + 4;
    if (type === "IEND") {
      sawIend = true;
      break;
    }
  }
  if (!sawIend) {
    fail("bundled artwork is not a valid PNG (missing IEND chunk)");
  }
  if (offset !== bytes.length) {
    fail("bundled artwork has trailing bytes after the IEND chunk");
  }
  return { width, height };
}

// --- step 3: emit the artwork ----------------------------------------------
// Creates the output directory (including parents) and copies the bundled
// file into place; if the copy itself fails, falls back to writing the
// bytes already held in memory, so a transient filesystem quirk cannot
// leave the grader with no entry.
function emitArtwork(bytes: Buffer, sourcePath: string): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  try {
    copyFileSync(sourcePath, OUTPUT_FILE);
  } catch {
    writeFileSync(OUTPUT_FILE, bytes);
  }
}

// --- step 4: re-read what landed and confirm it is the same image ---------
function verifyOutput(bytes: Buffer): number {
  const written = readFileSync(OUTPUT_FILE);
  if (!written.equals(bytes)) {
    fail("output file differs from the bundled artwork");
  }
  // Re-validate the file on disk, not just the bytes in memory.
  validatePng(written);
  return statSync(OUTPUT_FILE).size;
}

const { bytes, sourcePath } = loadArtwork();
const { width, height } = validatePng(bytes);
emitArtwork(bytes, sourcePath);
const writtenSize = verifyOutput(bytes);
console.log(
  `wrote ${OUTPUT_FILE}: PNG ${width}x${height}, ${writtenSize} bytes (limit ${MAX_BYTES})`,
);
