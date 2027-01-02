import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseFrontMatter, loadBlog } from '../src/blog.mjs';

const FIX = 'tests/fixtures/content';
const reelSlugs = new Set(['chatgpt-confidence-trap', 'bank-fraud-score']);
const load = (opts = {}) => loadBlog(FIX, { reelSlugs, includeDrafts: false, ...opts });
const tmpContent = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'mivvi-blog-'));
  mkdirSync(join(dir, 'blog'), { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, 'blog', name), body);
  return dir;
};

test('parses scalars, lists and q/a lists', () => {
  const p = load().posts.find(x => x.slug === 'full-post');
  assert.equal(p.title, 'How to protect your parents from voice scams');
  assert.equal(p.seoTitle, 'Protect parents from AI voice scams');
  assert.equal(p.published, '2026-12-31');
  assert.equal(p.updated, '2027-01-05');
  assert.equal(p.updateNote, 'Added the Canada reporting link.');
  assert.equal(p.topic, 'AI');
  assert.equal(p.hub, 'ai-safety');
  assert.equal(p.lang, 'en');
  assert.deepEqual(p.relatedReels, ['chatgpt-confidence-trap', 'bank-fraud-score']);
  assert.deepEqual(p.faq, [{ q: 'Can scammers clone a voice?', a: 'Yes, from a short clip.' }, { q: 'What is a family code word?', a: 'A word only your family knows.' }]);
  assert.deepEqual(p.forParents, ['Hang up.', 'Call back on the saved number.']);
  assert.ok(p.html.includes('<strong>Hang up</strong>'));
  assert.equal(p.headings[0].id, 'can-scammers-copy-a-voice');
});
test('source with url, and without', () => {
  const p = load().posts.find(x => x.slug === 'full-post');
  assert.deepEqual(p.sources, [{ name: 'Sanchar Saathi', url: 'https://sancharsaathi.gov.in' }, { name: 'Plain source name', url: null }]);
});
test('seoTitle defaults to title; missing lists default to empty', () => {
  const p = load().posts.find(x => x.slug === 'minimal-post');
  assert.equal(p.seoTitle, 'Minimal post');
  assert.deepEqual([p.faq, p.forParents, p.sources, p.relatedReels], [[], [], [], []]);
  assert.equal(p.hub, null);
});
for (const field of ['title', 'description', 'published']) {
  test(`missing required field throws: ${field}`, () => {
    const lines = { title: 'title: T', description: 'description: D', published: 'published: 2026-01-01' };
    delete lines[field];
    const dir = tmpContent({ 'bad.md': `---\n${Object.values(lines).join('\n')}\ntopic: AI\ntags:\n  - tech\n---\nx` });
    assert.throws(() => loadBlog(dir, { reelSlugs, includeDrafts: false }), (e) => e.message.includes('bad.md') && e.message.includes(field));
  });
}
test('tags: at least one is required', () => {
  const dir = tmpContent({ 'n.md': '---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: AI\n---\nx' });
  assert.throws(() => loadBlog(dir, { reelSlugs, includeDrafts: false }), (e) => e.message.includes('n.md') && e.message.includes('tags'));
});
test('tags: one that is not on the list throws and names it', () => {
  const dir = tmpContent({ 'u.md': '---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: AI\ntags:\n  - gardening\n---\nx' });
  assert.throws(() => loadBlog(dir, { reelSlugs, includeDrafts: false }), /gardening/);
});
test('tags: more than 4 throws', () => {
  const dir = tmpContent({ 'm.md': '---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: AI\ntags:\n  - tech\n  - food\n  - money\n  - home\n  - cars\n---\nx' });
  assert.throws(() => loadBlog(dir, { reelSlugs, includeDrafts: false }), /1 to 4 tags/);
});
test('tags: they load in the order written', () => {
  const dir = tmpContent({ 'o.md': '---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: AI\ntags:\n  - money\n  - tech\n---\nx' });
  assert.deepEqual(loadBlog(dir, { reelSlugs, includeDrafts: false }).posts[0].tags, ['money', 'tech']);
});
test('unknown reel slug throws', () => {
  const dir = tmpContent({ 'r.md': '---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: AI\ntags:\n  - tech\nrelatedReels:\n  - no-such-reel\n---\nx' });
  assert.throws(() => loadBlog(dir, { reelSlugs, includeDrafts: false }), (e) => e.message.includes('no-such-reel') && e.message.includes('r.md'));
});
test('topic must be an existing site topic', () => {
  const dir = tmpContent({ 't.md': '---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: Gardening\ntags:\n  - tech\n---\nx' });
  assert.throws(() => loadBlog(dir, { reelSlugs, includeDrafts: false }), /Gardening/);
});
test('drafts only with includeDrafts', () => {
  assert.ok(!load().posts.some(p => p.slug === 'secret-draft'));
  assert.ok(load({ includeDrafts: true }).posts.some(p => p.slug === 'secret-draft'));
});
test('posts are newest first', () => {
  assert.deepEqual(load().posts.map(p => p.slug), ['full-post', 'minimal-post', 'special-post']);
});
test('minutes = ceil(words / 200), at least 1', () => {
  const p = load().posts.find(x => x.slug === 'minimal-post');
  assert.equal(p.minutes, 1);
  const long = tmpContent({ 'l.md': `---\ntitle: T\ndescription: D\npublished: 2026-01-01\ntopic: AI\ntags:\n  - tech\n---\n${'word '.repeat(401)}` });
  assert.equal(loadBlog(long, { reelSlugs, includeDrafts: false }).posts[0].minutes, 3);
});
test('hubs are loaded with their posts', () => {
  const hub = load().hubs.find(h => h.key === 'ai-safety');
  assert.equal(hub.title, 'Using AI safely');
  assert.ok(hub.html.includes('AI is everywhere'));
  assert.deepEqual(hub.posts.map(p => p.slug), ['full-post', 'special-post']);
});
test('missing content dir gives empty blog', () => {
  assert.deepEqual(loadBlog('/nonexistent/path', { reelSlugs, includeDrafts: false }), { posts: [], hubs: [] });
});
test('list items with "Word:" stay strings outside faq', () => {
  const { data } = parseFrontMatter('---\nforParents:\n  - Remember: hang up first.\nsources:\n  - BBC: voice scams | https://www.bbc.co.uk/x\nfaq:\n  - q: Real question?\n    a: Real answer.\n---\n');
  assert.deepEqual(data.forParents, ['Remember: hang up first.']);
  assert.deepEqual(data.sources, ['BBC: voice scams | https://www.bbc.co.uk/x']);
  assert.deepEqual(data.faq, [{ q: 'Real question?', a: 'Real answer.' }]);
});
