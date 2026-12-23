// Boost X entry program (Node 22, standard library only).
// The entry itself is the posts listed in POSTS.json; this program
// validates that list, copies the file to the output directory and
// exits 0.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsPath = join(botDir, 'POSTS.json');

// Fail loudly on a malformed entry instead of handing in a list the
// house would refuse: 1 to 4 distinct x.com status addresses.
function validatePosts(path: string): void {
  const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json must list between 1 and 4 posts');
  }
  const seen = new Set<string>();
  for (const post of posts) {
    if (typeof post !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
      throw new Error(`not an x.com status address: ${String(post)}`);
    }
    if (seen.has(post)) throw new Error(`duplicate post: ${post}`);
    seen.add(post);
  }
}

mkdirSync(outputDir, { recursive: true });
try {
  validatePosts(postsPath);
  copyFileSync(postsPath, join(outputDir, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json is not a valid entry: ${(err as Error).message}`);
  process.exit(1);
}
