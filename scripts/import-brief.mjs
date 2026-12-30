// One-time import: turns the reel library in MIVVI-WEBSITE.md into data/reels.json.
import { readFileSync, writeFileSync } from 'node:fs';
const [,, mdPath, outPath] = process.argv;
const md = readFileSync(mdPath, 'utf8');
const blocks = md.split(/\n### Reel (\d+): /).slice(1);
const reels = [];
for (let i = 0; i < blocks.length; i += 2) {
  const num = blocks[i];
  const body = blocks[i + 1].split('\n---')[0];
  const title = body.split('\n')[0].trim();
  const field = (name) => (body.match(new RegExp(`- \\*\\*${name}:\\*\\* (.+)`)) || [])[1]?.trim();
  const video = field('Video') || '';
  const yt = (video.match(/shorts\/([\w-]+)/) || [])[1] || null;
  const script = [...body.matchAll(/^- `(\d+:\d+)` (.+)$/gm)].map(([, t, line]) => {
    const m = line.match(/^([A-Z][A-Z ]+): (.+)$/);
    return m ? { t, speaker: m[1].toLowerCase().replace(/\b\w/g, c => c.toUpperCase()), text: m[2] } : { t, text: line };
  });
  const good = (body.match(/\*\*Good to know:\*\* (.+)/) || [])[1]?.trim() || null;
  const sources = (body.match(/\*\*Sources:\*\* (.+)/) || [])[1]?.trim().replace(/\.$/, '').split('; ') || [];
  const unchecked = /Check them against the finished video/.test(body);
  reels.push({
    num, slug: field('Slug').replace(/`/g, ''), title,
    hook: field('Hook'), description: field('Description'), topic: field('Topic'),
    seconds: parseInt(field('Length')), style: field('Style'),
    youtubeId: yt, script, goodToKnow: good, sources,
    ...(unchecked ? { transcriptNote: 'From the production script. The finished video may differ slightly.' } : {})
  });
}
writeFileSync(outPath, JSON.stringify({ featured: 'i5-failed-i9', reels }, null, 2) + '\n');
console.log(reels.map(r => `${r.num} ${r.slug} yt=${r.youtubeId} lines=${r.script.length} src=${r.sources.length}`).join('\n'));
