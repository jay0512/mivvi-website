// Makes the small home-page thumbnails: 360x640 WebP, about a fifth the size of YouTube's 720x1280 JPEG.
// Dev-only: uses macOS sips and Homebrew cwebp. Vercel never runs it. Reels without a file here
// fall back to YouTube's own thumbnail, so a new reel still shows a picture before this is run.
//   node scripts/thumbs.mjs          (only makes missing ones)
//   node scripts/thumbs.mjs --force  (remakes all)
// Writes data/thumbs/<youtubeId>.webp. Commit those files.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadReels } from '../src/reels.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'data', 'thumbs');
const force = process.argv.includes('--force');
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'mivvi-thumbs-'));

for (const r of loadReels(root).reels.filter(r => r.youtubeId)) {
  const dest = join(out, `${r.youtubeId}.webp`);
  if (existsSync(dest) && !force) continue;
  let jpg;
  for (const q of ['oardefault', 'hqdefault']) {
    const res = await fetch(`https://i.ytimg.com/vi/${r.youtubeId}/${q}.jpg`);
    if (res.ok) { jpg = Buffer.from(await res.arrayBuffer()); break; }
  }
  if (!jpg) { console.warn(`No thumbnail for ${r.slug}`); continue; }
  const src = join(tmp, `${r.youtubeId}.jpg`), small = join(tmp, `${r.youtubeId}-360.jpg`);
  writeFileSync(src, jpg);
  execFileSync('sips', ['--resampleWidth', '360', src, '--out', small], { stdio: 'ignore' });
  execFileSync('cwebp', ['-quiet', '-q', '72', small, '-o', dest]);
  console.log(`Wrote data/thumbs/${r.youtubeId}.webp`);
}
