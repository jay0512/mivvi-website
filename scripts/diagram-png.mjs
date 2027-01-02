// Turns each drawing in content/blog/diagrams/*.svg into a 1200px-wide PNG in content/blog/diagrams/png/.
// Google Discover and Google Images want real image files, not drawings inside the page.
// Run: node scripts/diagram-png.mjs [name ...]   (no names = every drawing). Needs Google Chrome.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dir = join(root, 'content/blog/diagrams');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(CHROME)) { console.error('Google Chrome is needed to make diagram images.'); process.exit(1); }
const names = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(dir).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
mkdirSync(join(dir, 'png'), { recursive: true });
const W = 1200, PAD = 48;
for (const name of names) {
  const svg = readFileSync(join(dir, `${name}.svg`), 'utf8').replace(/<\?xml[^>]*>\s*/, '');
  const [, , vw, vh] = svg.match(/viewBox="([\d.\s]+)"/)[1].trim().split(/\s+/).map(Number);
  const H = Math.round((vh * (W - 2 * PAD)) / vw) + 2 * PAD + 40;
  const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,600..900&display=block">
<style>* { box-sizing: border-box; margin: 0; } html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { background: #FFFBF0; font-family: Inter, Arial, sans-serif; color: #1E1716; padding: ${PAD}px; position: relative; }
svg { display: block; width: 100%; height: auto; }
.logo { position: absolute; right: ${PAD}px; bottom: 22px; font-weight: 900; font-size: 30px; letter-spacing: -0.06em; }
.logo i { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #FF4D4D; margin-left: 2px; }</style></head>
<body>${svg}<div class="logo">mivvi<i></i></div></body></html>`;
  const tmp = mkdtempSync(join(tmpdir(), 'mivvi-dg-')), page = join(tmp, 'd.html'), out = join(dir, 'png', `${name}.png`);
  writeFileSync(page, html);
  execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${W},${H}`, '--virtual-time-budget=4000', `--screenshot=${out}`, `file://${page}`], { stdio: 'pipe' });
  const png = readFileSync(out);
  console.log(`Wrote ${out} (${png.readUInt32BE(16)}x${png.readUInt32BE(20)})`);
}
