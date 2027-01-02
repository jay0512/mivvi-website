// Loads blog posts from content/blog/*.md. No dependencies.
// Each file starts with front matter between --- lines (a small YAML subset), then Markdown.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { renderMarkdown } from './markdown.mjs';
import { TOPICS } from './reels.mjs';

const unquote = (v) => {
  const t = v.trim();
  return t.length >= 2 && t.startsWith('"') && t.endsWith('"') ? t.slice(1, -1).replace(/\\"/g, '"') : t;
};

// Supports:  key: value | key: followed by "  - item" lines | "  - q: …" followed by "    a: …".
export function parseFrontMatter(src) {
  const text = src.replace(/\r\n?/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data = {};
  let listKey = null;
  for (const raw of m[1].split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const top = raw.match(/^([A-Za-z][\w]*):\s*(.*)$/);
    if (top) {
      const [, key, value] = top;
      if (value === '') { data[key] = []; listKey = key; } else { data[key] = unquote(value); listKey = null; }
      continue;
    }
    const item = raw.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      // Only faq items are key: value maps. Anywhere else, "Remember: hang up" stays plain text.
      const kv = listKey === 'faq' ? item[1].match(/^([A-Za-z]\w*):\s+(.*)$/) : null;
      data[listKey].push(kv ? { [kv[1]]: unquote(kv[2]) } : unquote(item[1]));
      continue;
    }
    const cont = raw.match(/^\s+([A-Za-z]\w*):\s+(.*)$/);
    const last = listKey && data[listKey].at(-1);
    if (cont && last && typeof last === 'object') { last[cont[1]] = unquote(cont[2]); continue; }
    throw new Error(`Can't read this front matter line: "${raw}"`);
  }
  return { data, body: m[2] };
}

// The fixed tag list. A post takes 1 to 4 of these; the blog page filters by them.
// Order here is the order of the filter buttons. Colors are the card colors.
export const TAGS = {
  food: { label: 'Food', color: 'yellow' },
  health: { label: 'Health & body', color: 'pink' },
  science: { label: 'Science', color: 'teal' },
  myths: { label: 'Myth or fact', color: 'yellow' },
  phones: { label: 'Phones', color: 'pink' },
  tech: { label: 'Tech & AI', color: 'teal' },
  privacy: { label: 'Privacy & safety', color: 'pink' },
  money: { label: 'Money', color: 'yellow' },
  home: { label: 'Home', color: 'teal' },
  travel: { label: 'Travel', color: 'teal' },
  family: { label: 'Kids & family', color: 'pink' },
  cars: { label: 'Cars', color: 'yellow' },
  history: { label: 'History', color: 'yellow' },
  animals: { label: 'Animals', color: 'teal' },
};

const REQUIRED = ['title', 'description', 'published', 'topic', 'tags'];
const asList = (v) => Array.isArray(v) ? v : v ? [v] : [];

function toPost(file, src, reelSlugs) {
  const { data, body } = parseFrontMatter(src);
  const name = basename(file);
  for (const f of REQUIRED) if (!data[f]) throw new Error(`${name}: missing "${f}" in the front matter.`);
  if (!TOPICS[data.topic]) throw new Error(`${name}: topic "${data.topic}" isn't a site topic. Use one of: ${Object.keys(TOPICS).join(', ')}.`);
  const tags = asList(data.tags);
  if (tags.length < 1 || tags.length > 4) throw new Error(`${name}: give 1 to 4 tags.`);
  for (const t of tags) if (!TAGS[t]) throw new Error(`${name}: tag "${t}" isn't on the list. Use one of: ${Object.keys(TAGS).join(', ')}.`);
  if (new Set(tags).size !== tags.length) throw new Error(`${name}: a tag is listed twice.`);
  const relatedReels = asList(data.relatedReels);
  for (const r of relatedReels) if (!reelSlugs.has(r)) throw new Error(`${name}: relatedReels has "${r}", but no reel has that slug.`);
  const { html, headings } = renderMarkdown(body);
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug: basename(file, '.md'),
    title: data.title, seoTitle: data.seoTitle || data.title, description: data.description,
    published: data.published, updated: data.updated || null, updateNote: data.updateNote || null,
    topic: data.topic, hub: data.hub || null, lang: data.lang || 'en', translationOf: data.translationOf || null,
    tags, relatedReels,
    faq: asList(data.faq).filter(f => f && f.q && f.a).map(f => ({ q: f.q, a: f.a })),
    forParents: asList(data.forParents), boxTitle: data.boxTitle || 'For your parents',
    sources: asList(data.sources).map(s => {
      const [n, url] = String(s).split(/\s+\|\s+/);
      return { name: n.trim(), url: url ? url.trim() : null };
    }),
    body, html, headings, words, minutes: Math.max(1, Math.ceil(words / 200)),
  };
}

const mdFiles = (dir) => existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.md')).map(f => join(dir, f)) : [];

export function loadBlog(contentDir, { reelSlugs, includeDrafts }) {
  const dir = join(contentDir, 'blog');
  if (!existsSync(dir)) return { posts: [], hubs: [] };
  const files = [...mdFiles(dir), ...(includeDrafts ? mdFiles(join(dir, 'drafts')) : [])];
  const posts = files.map(f => toPost(f, readFileSync(f, 'utf8'), reelSlugs))
    .sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));

  const hubs = mdFiles(join(dir, '_hubs')).map(f => {
    const { data, body } = parseFrontMatter(readFileSync(f, 'utf8'));
    const key = basename(f, '.md');
    if (!data.title || !data.description) throw new Error(`_hubs/${key}.md: needs "title" and "description".`);
    return { key, title: data.title, description: data.description, html: renderMarkdown(body).html, posts: posts.filter(p => p.hub === key) };
  });
  for (const p of posts) {
    if (p.hub && !hubs.some(h => h.key === p.hub)) throw new Error(`${p.slug}.md: hub "${p.hub}" has no content/blog/_hubs/${p.hub}.md file.`);
  }
  return { posts, hubs };
}
