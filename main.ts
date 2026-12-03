// One image summing up 3 December 2026's world news, for make.fun's
// "Sum up 3 December's world news in one image" bounty.
//
// The program copies the front page this repository holds (entry.png, a
// 1024x1024 newspaper page drawn programmatically with PIL by the agent
// that built this entry) to /output/entry.png. It refuses to run when the
// picture is missing, is not a whole PNG, is not 1024 by 1024 pixels, or
// is over the 1 MiB gate cap, so a broken picture never reaches the gate.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const WIDTH = 1024;
const HEIGHT = 1024;
const MAX_BYTES = 1048576;

const bytes = readFileSync(ENTRY);
assertWholePng(bytes);
if (bytes.length > MAX_BYTES) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB gate cap`);
}
// The grader always provides /output, but a local run may point at a fresh
// directory: create it instead of failing on a missing folder.
mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(ENTRY, join(OUT_DIR, 'entry.png'));
console.error(
  `main.ts: copied entry.png (${bytes.length} bytes, ${WIDTH}x${HEIGHT}) to ` +
  join(OUT_DIR, 'entry.png'),
);

/** Throw unless `b` is a whole PNG of the expected size, checked via IHDR and IEND. */
function assertWholePng(b: Buffer): void {
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !signature.every((v, i) => b[i] === v)) {
    throw new Error('entry.png is not a PNG (bad signature)');
  }
  if (b.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('entry.png has no IHDR chunk');
  }
  const width = b.readUInt32BE(16);
  const height = b.readUInt32BE(20);
  if (width !== WIDTH || height !== HEIGHT) {
    throw new Error(`entry.png is ${width}x${height}, expected ${WIDTH}x${HEIGHT}`);
  }
  const iend = Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
  if (!b.subarray(b.length - 12).equals(iend)) {
    throw new Error('entry.png is truncated (no IEND chunk)');
  }
}
