// Pulls the latest videos from the Mivvi YouTube channel feed into data/youtube.json.
// The feed only lists the newest 15 videos, so this file keeps every video it has ever seen.
// No API key needed. Run: node scripts/sync-youtube.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHANNEL_ID = 'UClQm1HzcasBuNWKW66eQZOg'; // youtube.com/@mivvitv
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'data/youtube.json');

const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');

const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
if (!res.ok) { console.error(`YouTube feed failed: HTTP ${res.status}. Keeping the saved videos.`); process.exit(0); }
const xml = await res.text();

const saved = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { videos: [] };
const byId = new Map(saved.videos.map(v => [v.id, v]));
const usedSlugs = new Set(saved.videos.map(v => v.slug));
let added = 0, updated = 0;

for (const entry of xml.split('<entry>').slice(1)) {
  const get = (tag) => decode((entry.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1]?.trim());
  const id = get('yt:videoId');
  if (!id) continue;
  const fresh = { id, title: get('title'), description: get('media:description'), published: get('published') };
  const old = byId.get(id);
  if (old) {
    // Keep the slug forever so links never break, even if the title is edited.
    if (old.title !== fresh.title || old.description !== fresh.description) updated++;
    byId.set(id, { ...old, ...fresh, slug: old.slug });
  } else {
    let slug = slugify(fresh.title) || id, n = 2;
    while (usedSlugs.has(slug)) slug = `${slugify(fresh.title)}-${n++}`;
    usedSlugs.add(slug);
    byId.set(id, { ...fresh, slug });
    added++;
  }
}

const videos = [...byId.values()].sort((a, b) => b.published.localeCompare(a.published));
writeFileSync(file, JSON.stringify({ channelId: CHANNEL_ID, videos }, null, 2) + '\n');
console.log(`YouTube sync: ${videos.length} videos saved (${added} new, ${updated} changed).`);
