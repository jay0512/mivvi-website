// Makes the 1200x630 share image for a blog post (the preview people see on WhatsApp and social media).
// Dev-only: uses the Google Chrome installed on this Mac. Vercel never runs it.
//   node scripts/og-image.mjs <slug> [contentDir]
// Writes content/blog/og/<slug>.png. Commit that file with the post.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBlog } from '../src/blog.mjs';
import { cast } from '../src/characters.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const [slug, dirArg] = process.argv.slice(2);
if (!slug) { console.error('Usage: node scripts/og-image.mjs <slug> [contentDir]'); process.exit(1); }
const contentDir = resolve(dirArg || join(root, 'content'));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(CHROME)) { console.error('Google Chrome is needed to make share images.'); process.exit(1); }

// Every reel slug counts as valid here: the image doesn't need reel data.
const reelSlugs = { has: () => true };
const post = loadBlog(contentDir, { reelSlugs, includeDrafts: true }).posts.find(p => p.slug === slug);
if (!post) { console.error(`No post called "${slug}" in ${contentDir}/blog (or its drafts folder).`); process.exit(1); }

const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const rules = post.forParents.slice(0, 3);
const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,600..900&display=block">
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { font-family: Inter, Arial, sans-serif; color: #1E1716; padding: 56px 64px;
    background: repeating-conic-gradient(from 0deg at 85% 110%, #FFC400 0 6deg, #FFD23B 6deg 12deg);
    display: grid; grid-template-columns: 1fr 250px; gap: 32px; align-items: center; }
  .logo { font-weight: 900; font-size: 44px; letter-spacing: -0.06em; display: inline-flex; align-items: baseline; }
  .logo i { width: 9px; height: 9px; border-radius: 50%; background: #FF4D4D; margin-left: 2px; }
  h1 { font-weight: 900; font-variation-settings: 'opsz' 32; font-size: ${post.title.length > 60 ? 46 : 54}px; line-height: 1.04; letter-spacing: -0.03em; margin: 18px 0 22px; }
  ol { list-style: none; padding: 0; display: grid; gap: 10px; }
  li { background: #FFFBF0; border: 3px solid #1E1716; border-radius: 14px; box-shadow: 4px 4px 0 #1E1716; padding: 10px 16px; font-weight: 800; font-size: 24px; line-height: 1.2; }
  li b { display: inline-block; min-width: 30px; }
  .char svg { width: 250px; height: auto; overflow: visible; }
</style></head><body>
  <div>
    <div class="logo">mivvi<i></i></div>
    <h1>${esc(post.title)}</h1>
    ${rules.length ? `<ol>${rules.map((r, i) => `<li><b>${i + 1}.</b>${esc(r)}</li>`).join('')}</ol>` : `<p style="font-size:28px;font-weight:600">${esc(post.description)}</p>`}
  </div>
  <div class="char">${cast.chip()}</div>
</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'mivvi-og-'));
const page = join(tmp, 'card.html');
writeFileSync(page, html);
const outDir = join(contentDir, 'blog/og');
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, `${slug}.png`);
execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1200,630', '--virtual-time-budget=4000', `--screenshot=${outFile}`, `file://${page}`], { stdio: 'pipe' });
const png = readFileSync(outFile);
console.log(`Wrote ${outFile} (${png.readUInt32BE(16)}x${png.readUInt32BE(20)})`);
