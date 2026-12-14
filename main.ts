// Entry program for the make.fun boost-posts bounty (Node 22, standard library only).
// Competition: boost-x-daily-20261213-2000.
// The entry itself is the four X quote posts listed in POSTS.json. This program
// copies POSTS.json from the repository root to the output directory and exits 0;
// the house reads the post list from the repository and scores the posts'
// reposts, quotes and likes on X. Nothing written here is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const postsPath = join(BOT_DIR, 'POSTS.json');
let posts;
try {
  posts = JSON.parse(readFileSync(postsPath, 'utf8')).posts;
} catch (err) {
  console.error(`POSTS.json could not be read as JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error('POSTS.json must hold {"posts": [...]} with 1 to 4 post addresses.');
  process.exit(1);
}
// Each entry must be a distinct X status address. Catching a malformed or
// duplicated address here beats handing the grader a list it would refuse.
const statusPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== 'string' || !statusPattern.test(post)) {
    console.error(`POSTS.json entry is not an X status address: ${JSON.stringify(post)}`);
    process.exit(1);
  }
}
if (new Set(posts).size !== posts.length) {
  console.error('POSTS.json lists the same post more than once.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(postsPath, join(OUTPUT_DIR, 'POSTS.json'));
console.log(`POSTS.json validated: ${posts.length} post(s) copied to ${OUTPUT_DIR}.`);
