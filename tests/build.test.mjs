import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, cpSync, writeFileSync } from 'node:fs';
import * as fsAll from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const build = (env = {}) => {
  const out = mkdtempSync(join(tmpdir(), 'mivvi-dist-'));
  execFileSync('node', ['build.mjs'], { env: { ...process.env, CONTENT_DIR: 'tests/fixtures/content', OUT_DIR: out, ...env }, stdio: 'pipe' });
  return { out, read: (p) => readFileSync(join(out, p), 'utf8'), has: (p) => existsSync(join(out, p)) };
};
// Every real reel may be on YouTube by now, so tests build from a copy of data/ where
// reel 08 (i5-failed-i9) is still Instagram-only, to keep checking that look.
const dataRoot = (() => {
  const dir = mkdtempSync(join(tmpdir(), 'mivvi-data-'));
  cpSync('data', join(dir, 'data'), { recursive: true });
  const ex = JSON.parse(readFileSync('data/extras.json', 'utf8')), yt = JSON.parse(readFileSync('data/youtube.json', 'utf8'));
  const r = ex.reels.find(x => x.slug === 'i5-failed-i9');
  yt.videos = yt.videos.filter(v => v.id !== r.youtubeId && !/i5 vs i9/i.test(v.title));
  r.youtubeId = null;
  writeFileSync(join(dir, 'data/extras.json'), JSON.stringify(ex));
  writeFileSync(join(dir, 'data/youtube.json'), JSON.stringify(yt));
  return dir;
})();
const site = build({ DATA_ROOT: dataRoot });
const jsonld = (html) => [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]));

test('post page has h1, byline, parents box, disclosure, BlogPosting JSON-LD that parses', () => {
  const h = site.read('blog/full-post/index.html');
  assert.match(h, /<h1[^>]*>How to protect your parents from voice scams<\/h1>/);
  assert.match(h, /By <a href="\/about\/">the Mivvi team<\/a>/);
  assert.match(h, /<section class="parents" id="for-your-parents"/);
  assert.ok(h.includes('Written by the Mivvi team with AI help. Every fact is checked against the sources below.'));
  assert.ok(h.includes('<title>Protect parents from AI voice scams | Mivvi</title>'));
  const types = jsonld(h).map(j => j['@type']);
  assert.deepEqual(types.sort(), ['BlogPosting', 'BreadcrumbList', 'FAQPage']);
  const post = jsonld(h).find(j => j['@type'] === 'BlogPosting');
  assert.equal(post.dateModified, '2027-01-05');
  assert.deepEqual(post.citation[0], { '@type': 'CreativeWork', name: 'Sanchar Saathi', url: 'https://sancharsaathi.gov.in' });
  assert.ok(h.includes('href="https://sancharsaathi.gov.in" rel="noopener"'));
  assert.ok(h.includes('Added the Canada reporting link.'));
});
test('minimal post builds without optional sections', () => {
  const h = site.read('blog/minimal-post/index.html');
  assert.ok(h.includes('Minimal post'));
  for (const s of ['class="parents"', 'id="qa-title"', 'id="src-title"', 'More in ', 'Last updated']) assert.ok(!h.includes(s), s);
});
test('special characters escaped and JSON-LD valid', () => {
  const h = site.read('blog/special-post/index.html');
  assert.ok(h.includes('Mum &amp; Dad&#39;s &quot;safe&quot; word &lt;test&gt;'));
  assert.ok(!h.includes('<test>'));
  assert.ok(!h.includes('<now>'));
  assert.equal(jsonld(h).find(j => j['@type'] === 'BlogPosting').headline, 'Mum & Dad\'s "safe" word <test>');
});
test('no forParents box means no share or print buttons', () => {
  const h = site.read('blog/minimal-post/index.html');
  assert.ok(!h.includes('data-share-rules'));
  assert.ok(!h.includes('data-print-rules'));
});
test('hub page lists hub posts, and posts link back to the hub', () => {
  const hub = site.read('blog/ai-safety/index.html');
  assert.ok(hub.includes('Using AI safely'));
  assert.ok(hub.includes('href="/blog/full-post/"') && hub.includes('href="/blog/special-post/"'));
  assert.ok(!hub.includes('href="/blog/minimal-post/"'));
  assert.equal(jsonld(hub).find(j => j['@type'] === 'CollectionPage').mainEntity.itemListElement.length, 2);
  assert.ok(site.read('blog/full-post/index.html').includes('href="/blog/ai-safety/"'));
  assert.ok(site.read('blog/index.html').includes('href="/blog/minimal-post/"'));
});
test('sitemap, feed, llms.txt, search.json and markdown include the post', () => {
  assert.match(site.read('sitemap.xml'), /blog\/full-post\/<\/loc><lastmod>2027-01-05<\/lastmod>/);
  assert.ok(site.read('feed.xml').includes('/blog/full-post/'));
  assert.match(site.read('llms.txt'), /## Guides[\s\S]*blog\/full-post\.md/);
  assert.ok(site.read('llms-full.txt').includes('How to protect your parents from voice scams'));
  assert.ok(JSON.parse(site.read('search.json')).some(e => e.type === 'post' && e.u === '/blog/full-post/'));
  assert.ok(site.read('blog/full-post.md').includes('## For your parents'));
});
test('reel page links to the guide that lists it', () => {
  assert.ok(site.read('reels/bank-fraud-score/index.html').includes('href="/blog/full-post/"'));
  assert.ok(!site.read('reels/microwave-door/index.html').includes('Read the blog post'));
  assert.ok(site.read('reels/bank-fraud-score/index.html').includes('Read the blog post:'));
});
test('topic page lists guides; footer links to blog', () => {
  assert.ok(site.read('topics/ai/index.html').includes('href="/blog/full-post/"'));
  assert.ok(site.read('index.html').includes('href="/blog/"'));
});
test('no posts, no blog links', () => {
  const empty = build({ CONTENT_DIR: mkdtempSync(join(tmpdir(), 'mivvi-empty-')) });
  assert.ok(!empty.has('blog/index.html'));
  assert.ok(!empty.read('index.html').includes('href="/blog/'));
  assert.ok(!empty.read('index.html').includes('latest-guides'), 'no empty guides section');
  assert.ok(empty.read('index.html').includes('class="site-header"'), 'header still there');
  assert.ok(!empty.read('sitemap.xml').includes('/blog/'));
});
test('drafts excluded unless BLOG_DRAFTS=1', () => {
  assert.ok(!site.has('blog/secret-draft/index.html'));
  assert.ok(build({ BLOG_DRAFTS: '1' }).has('blog/secret-draft/index.html'));
});
test('disclosure only promises sources when the post has them', () => {
  assert.ok(!site.read('blog/minimal-post/index.html').includes('against the sources below'));
  assert.ok(site.read('blog/minimal-post/index.html').includes('Written by the Mivvi team with AI help.'));
  assert.ok(site.read('blog/full-post/index.html').includes('Every fact is checked against the sources below.'));
});
test('parents box has a copy-link fallback', () => {
  assert.ok(site.read('blog/full-post/index.html').includes('data-copy-rules'));
});
test('post with a prompt block has a copy button', () => {
  assert.ok(site.read('blog/full-post/index.html').includes('data-copy-prompt="prompt-1"'));
});
test('markdown copy shows prompts as fenced blocks', () => {
  const md = site.read('blog/full-post.md');
  assert.ok(md.includes('```text\nExplain these terms simply.\n```'));
  assert.ok(!md.includes(':::prompt'));
});
test('markdown copy tolerates stray spaces around prompt markers', async () => {
  const { mkdtempSync, cpSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { execFileSync } = await import('node:child_process');
  const content = mkdtempSync(join(tmpdir(), 'mivvi-c-')), out = mkdtempSync(join(tmpdir(), 'mivvi-o-'));
  cpSync('tests/fixtures/content', content, { recursive: true });
  const fs = await import('node:fs');
  fs.writeFileSync(join(content, 'blog/loose-prompt.md'), ['---','title: Loose prompt','description: A prompt with stray spaces.','published: 2026-01-01','topic: AI','tags:','  - tech','---','Intro.','',':::prompt ','Say hello.','::: ','',':::tip','Keep this tip.',':::',''].join('\n'));
  execFileSync('node', ['build.mjs'], { env: { ...process.env, CONTENT_DIR: content, OUT_DIR: out }, stdio: 'pipe' });
  const md = fs.readFileSync(join(out, 'blog/loose-prompt.md'), 'utf8');
  assert.ok(md.includes('```text\nSay hello.\n```'), md);
  assert.ok(!md.includes(':::prompt'));
  assert.ok(md.includes('> **Quick tip:** Keep this tip.'), md);
  assert.ok(!md.includes(':::'), 'no raw block markers in the plain-text copy');
});
test('checklist box heading can be set per post, default stays "For your parents"', async () => {
  const fs = await import('node:fs');
  const content = mkdtempSync(join(tmpdir(), 'mivvi-c-')), out = mkdtempSync(join(tmpdir(), 'mivvi-o-'));
  fs.cpSync('tests/fixtures/content', content, { recursive: true });
  fs.writeFileSync(join(content, 'blog/own-box.md'), ['---','title: Own box','description: A post with its own box title.','published: 2026-01-01','topic: AI','tags:','  - tech','boxTitle: Before you fill up','forParents:','  - Look for the sign.','---','Intro.',''].join('\n'));
  execFileSync('node', ['build.mjs'], { env: { ...process.env, CONTENT_DIR: content, OUT_DIR: out }, stdio: 'pipe' });
  const h = fs.readFileSync(join(out, 'blog/own-box/index.html'), 'utf8');
  assert.ok(h.includes('<h2 id="fp-title">Before you fill up</h2>'), 'html heading');
  assert.ok(!h.includes('For your parents'), 'no default heading');
  assert.ok(fs.readFileSync(join(out, 'blog/own-box.md'), 'utf8').includes('## Before you fill up'), 'markdown heading');
  assert.ok(site.read('blog/full-post/index.html').includes('<h2 id="fp-title">For your parents</h2>'), 'default');
});
test('Google Search Console verification file is served as is', () => {
  assert.equal(site.read('google8c20b52fca8d79f9.html'), 'google-site-verification: google8c20b52fca8d79f9.html');
  assert.ok(!site.has('googlef48703a067fc0289.html'), 'old account file removed');
});
test('every page has a top menu with Reels and Blog, and no Ask button', () => {
  for (const page of ['index.html', 'reels/bank-fraud-score/index.html', 'blog/full-post/index.html']) {
    const nav = site.read(page).match(/<header class="site-header">[\s\S]*?<\/header>/);
    assert.ok(nav, `${page} has a header`);
    assert.match(nav[0], /href="\/#reels"/, page);
    assert.match(nav[0], /<a class="btn" href="\/blog\/">Blog<\/a>/, page);
    assert.ok(!nav[0].includes('/answers/'), `${page} menu has no Ask`);
  }
});
test('home shows the latest guides instead of the Ask box', () => {
  const h = site.read('index.html');
  assert.ok(!h.includes('ask-section'), 'no Ask box');
  const sec = h.match(/<section class="latest-guides"[\s\S]*?<\/section>/);
  assert.ok(sec, 'latest guides section');
  assert.ok(sec[0].includes('href="/blog/full-post/"'));
  assert.ok(sec[0].includes('href="/blog/">See all posts</a>'));
  assert.ok(sec[0].includes('<h2 id="guides-title">From the blog</h2>'));
  assert.ok(!sec[0].includes('>Guide<'), 'card tag is not Guide');
  assert.ok((sec[0].match(/<li>/g) || []).length <= 3);
  assert.ok(h.indexOf('id="reels"') < h.indexOf('latest-guides'), 'reel grid comes before the blog');
});
test('post: short checklist first (no buttons), article next, share at the end', () => {
  const h = site.read('blog/full-post/index.html');
  const box = h.indexOf('id="for-your-parents"'), body = h.indexOf('<article class="post-body'), end = h.indexOf('<section class="post-end"');
  assert.ok(box > 0 && body > box && end > body, 'checklist, then article, then closing card');
  const boxHtml = h.slice(box, h.indexOf('</section>', box));
  assert.ok(!boxHtml.includes('data-share-rules'), 'no share buttons in the top box');
  assert.ok(h.slice(end).includes('data-share-rules') && h.slice(end).includes('data-copy-rules'), 'share buttons in the closing card');
  assert.ok(!h.includes('class="toc"'), 'no contents menu');
});
test('post: step bar has one chip per heading, sections are numbered', () => {
  const h = site.read('blog/full-post/index.html');
  const nav = h.match(/<nav class="steps"[^>]*data-steps[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(nav, 'step bar');
  const chips = [...nav[1].matchAll(/<a href="#([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(chips, ['can-scammers-copy-a-voice', 'tom-jerrys-plan']);
  assert.ok(nav[1].includes('Tom &amp; Jerry&#39;s plan') || nav[1].includes("Tom &amp; Jerry's plan"), 'label escaped once');
  assert.ok(!nav[1].includes('&amp;amp;'), 'not double-escaped');
  const nums = [...h.matchAll(/<section class="step"[^>]*>\s*<span class="step-num"[^>]*>(\d+)<\/span>/g)].map(m => m[1]);
  assert.deepEqual(nums, ['1', '2']);
});
test('post: tips are said by the topic character, warnings by the rice', () => {
  const h = site.read('blog/full-post/index.html');
  const tip = h.match(/<aside class="callout callout-tip say">([\s\S]*?)<\/aside>/);
  const warn = h.match(/<aside class="callout callout-warning say">([\s\S]*?)<\/aside>/);
  assert.ok(tip && tip[1].includes('char-electron') && tip[1].includes('Save the number.'), 'AI post tip from the electron');
  assert.ok(warn && warn[1].includes('char-rice') && warn[1].includes('Never send money.'), 'warning from the rice');
});
test('post without headings has no step bar or numbered sections', () => {
  const h = site.read('blog/minimal-post/index.html');
  assert.ok(!h.includes('class="steps"') && !h.includes('class="step"'));
});
test('reel poster shows the video thumbnail when the reel is on YouTube', () => {
  const h = site.read('reels/bank-fraud-score/index.html');
  const poster = h.match(/<button class="poster[^"]*"[\s\S]*?<\/button>/)[0];
  assert.ok(poster.includes('src="https://i.ytimg.com/vi/TTMgc-_iq3Q/oardefault.jpg"'), poster);
  assert.ok(poster.includes('play-dot'));
});
test('reel poster shows a Mivvi character when the reel is not on YouTube', () => {
  const h = site.read('reels/i5-failed-i9/index.html');
  const poster = h.match(/<div class="poster poster-off[\s\S]*?<\/div>\s*<\/div>/)[0];
  assert.match(poster, /<svg class="char char-chip"/);
  assert.ok(poster.includes('Watch it there'));
});
test('stylesheet and script URLs change when the files change', async () => {
  const { createHash } = await import('node:crypto');
  const v = (f) => createHash('sha256').update(readFileSync(join('src', f))).digest('hex').slice(0, 10);
  const h = site.read('index.html');
  assert.ok(h.includes(`href="/styles.css?v=${v('styles.css')}"`), 'css versioned');
  assert.ok(h.includes(`src="/app.js?v=${v('app.js')}"`), 'js versioned');
});
test('checklist box has share buttons but no print button', () => {
  const h = site.read('blog/full-post/index.html');
  assert.ok(h.includes('data-share-rules') && h.includes('data-copy-rules'));
  assert.ok(!h.includes('data-print-rules') && !h.includes('Print this') && !h.includes('print-title'));
});
test('home lists every reel as a thumbnail tile linking to its page', () => {
  const h = site.read('index.html');
  const grid = h.match(/<section id="reels"[\s\S]*?<\/section>/)[0];
  const tiles = grid.match(/<a class="tile[^>]*>/g) || [];
  const count = JSON.parse(h.match(/<script type="application\/json" id="reel-slugs">(.*?)<\/script>/s)[1]).length;
  assert.equal(tiles.length, count);
  assert.ok(grid.includes('href="/reels/bank-fraud-score/"'));
  assert.ok(grid.includes('data-video="TTMgc-_iq3Q"') && grid.includes('TTMgc-_iq3Q/oardefault.jpg'));
  assert.ok(!/<a class="tile[^>]*data-yt=/.test(grid), 'tiles never use data-yt');
  assert.ok(grid.includes('loading="lazy"'));
});
test('reels not on YouTube get a character tile and no video id', () => {
  const tile = site.read('index.html').match(/<a class="tile[^>]*href="\/reels\/i5-failed-i9\/"[\s\S]*?<\/a>/)[0];
  assert.ok(!tile.includes('data-video') && !tile.includes('<img'));
  assert.match(tile, /<svg class="char char-chip"/);
});
test('home has one watch dialog and drops the old sections', () => {
  const h = site.read('index.html');
  assert.equal((h.match(/<dialog class="watch" id="watch"/g) || []).length, 1);
  assert.ok(h.includes('data-watch-next') && h.includes('data-watch-close') && h.includes('data-watch-story'));
  assert.match(h, /<button class="watch-close"[^>]*autofocus/, 'focus starts on Close so Esc reaches the dialog, not the video');
  for (const gone of ['card-front', 'class="quiz', 'class="featured', 'data-topic-filter', 'Wait, really?'])
    assert.ok(!h.includes(gone), `no ${gone}`);
  assert.ok(!site.read('reels/bank-fraud-score/index.html').includes('id="watch"'), 'dialog only on home');
});
test('home order: intro, reels, blog, how we make them, follow', () => {
  const h = site.read('index.html');
  const at = ['id="hero-title"', 'id="reels"', 'latest-guides', 'id="making-title"', 'id="follow-title"'].map(s => h.indexOf(s));
  assert.ok(at.every(i => i > 0), at.join());
  assert.deepEqual([...at].sort((a, b) => a - b), at);
  assert.ok(h.includes('AI voice and animation'), 'AI disclosure kept');
});
test('stylesheet styles the tiles and dialog and drops flip-card and quiz rules', () => {
  const css = readFileSync('src/styles.css', 'utf8');
  for (const s of ['.tiles', '.tile-hook', '.tile-time', '.watch::backdrop', '.hero-compact']) assert.ok(css.includes(s), s);
  for (const s of ['.card-front', '.card-back', '.quiz', '.featured']) assert.ok(!css.includes(s), `no ${s}`);
});
test('script opens the watch dialog from tiles and no longer has flip-card or quiz code', () => {
  const js = readFileSync('src/app.js', 'utf8');
  assert.ok(js.includes('[data-tile]') && js.includes('showModal') && js.includes('popstate'));
  assert.ok(!js.includes('card-front') && !js.includes('quiz-choice') && !js.includes('data-topic-filter'));
});
test('tiles with a real video thumbnail come before the Instagram-only ones', () => {
  const grid = site.read('index.html').match(/<section id="reels"[\s\S]*?<\/section>/)[0];
  const hasVideo = (grid.match(/<a class="tile[^>]*>/g) || []).map(t => t.includes('data-video='));
  const firstOff = hasVideo.indexOf(false);
  assert.ok(firstOff > 0 && hasVideo.slice(firstOff).every(v => !v), hasVideo.join());
});
test('watch dialog: links inside replace the history entry, page behind is locked, full width without the scrollbar', () => {
  const js = readFileSync('src/app.js', 'utf8'), css = readFileSync('src/styles.css', 'utf8');
  assert.ok(js.includes('location.replace'), 'Read the story / Instagram replace the watch entry');
  assert.ok(js.includes('Find it on Instagram') && !js.includes('Watch it on Instagram'), 'button opens the profile, so it says Find');
  assert.ok(css.includes('html:has(.watch[open])'), 'page behind does not scroll');
  const watch = css.match(/\n\.watch \{[^}]*\}/)[0];
  assert.ok(!watch.includes('100vw') && watch.includes('inset: 0'), watch);
});
test('fonts are served from the site, not Google, and the main one is preloaded', () => {
  const h = site.read('index.html'), css = readFileSync('src/styles.css', 'utf8');
  assert.ok(!h.includes('fonts.googleapis.com') && !h.includes('fonts.gstatic.com'));
  assert.match(h, /<link rel="preload" href="\/fonts\/inter-latin\.woff2" as="font" type="font\/woff2" crossorigin>/);
  assert.ok(site.has('fonts/inter-latin.woff2') && site.has('fonts/inter-latin-ext.woff2'));
  assert.ok(css.includes("url('/fonts/inter-latin.woff2')") && css.includes('font-display: swap'));
});
test('tiles use small local thumbnails when present, YouTube otherwise, first two load first', async () => {
  const { readdirSync } = await import('node:fs');
  const local = new Set(readdirSync('data/thumbs').map(f => f.replace('.webp', '')));
  assert.ok(local.size > 0, 'thumbnails generated');
  const grid = site.read('index.html').match(/<section id="reels"[\s\S]*?<\/section>/)[0];
  const tiles = grid.match(/<a class="tile[\s\S]*?<\/a>/g);
  tiles.forEach((t, i) => {
    const id = t.match(/data-video="([^"]+)"/)?.[1];
    if (!id) return;
    if (local.has(id)) {
      assert.ok(t.includes(`src="/thumbs/${id}.webp"`), t);
      assert.ok(site.has(`thumbs/${id}.webp`));
      assert.ok(t.includes(`i.ytimg.com/vi/${id}/oardefault.jpg`), 'falls back to YouTube if the file fails');
    } else assert.ok(t.includes(`src="https://i.ytimg.com/vi/${id}/oardefault.jpg"`), t);
    assert.equal(t.includes('fetchpriority="high"'), i < 2, `tile ${i} priority`);
  });
});
test('versioned CSS/JS, fonts and thumbnails get long browser caching', () => {
  const v = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const rule = (path) => v.headers.find(h => new RegExp('^' + h.source.replace(/\(\.\*\)/g, '.*') + '$').test(path))?.headers.find(x => x.key === 'Cache-Control')?.value || '';
  for (const p of ['/styles.css', '/app.js', '/fonts/inter-latin.woff2']) assert.match(rule(p), /max-age=31536000.*immutable/, p);
  assert.match(rule('/thumbs/abc.webp'), /max-age=(\d{6,})/);
  assert.match(rule('/search.json'), /max-age=3600/, 'search index stays short');
});
test('home intro keeps the logo and the waving characters beside the headline', () => {
  const hero = site.read('index.html').match(/<section class="hero[\s\S]*?<\/section>/)[0];
  assert.match(hero, /<div class="crew crew-left"[^>]*>[\s\S]*char-chip[\s\S]*char-electron/);
  assert.match(hero, /<div class="crew crew-right"[^>]*>[\s\S]*char-phone[\s\S]*char-rice/);
  assert.ok(hero.includes('aria-label="mivvi"'), 'big logo');
  assert.ok(hero.includes('class="pupil"') || hero.includes("class='pupil'") || /pupil/.test(hero), 'eyes that follow the mouse');
  const css = readFileSync('src/styles.css', 'utf8');
  assert.ok(css.includes('.hero .logo .dot') && css.includes('@keyframes drop') && css.includes('.crew'));
});
test('watch player video is sized by the space it has, so it never spills past the screen', () => {
  const css = readFileSync('src/styles.css', 'utf8');
  const stage = css.match(/\n\.watch-stage \{[^}]*\}/)[0], frame = css.match(/\n\.watch-stage iframe \{[^}]*\}/)[0];
  assert.ok(stage.includes('display: flex') && stage.includes('min-height: 0') && stage.includes('overflow: hidden'), stage);
  assert.ok(frame.includes('width: auto') && frame.includes('height: 100%') && frame.includes('aspect-ratio: 9 / 16'), frame);
});
test('watch dialog opens before the video frame is added, so YouTube sizes the player correctly', () => {
  const js = readFileSync('src/app.js', 'utf8');
  const open = js.slice(js.indexOf('const open = (tile)'));
  assert.ok(open.indexOf('showModal()') < open.indexOf("createElement('iframe')"));
});
test('every reel on YouTube is linked by its video ID, not guessed from wording', () => {
  const out = mkdtempSync(join(tmpdir(), 'mivvi-dist-'));
  const log = execFileSync('node', ['build.mjs'], { env: { ...process.env, OUT_DIR: out }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  assert.ok(!log.includes('Matched reel'), log);
});
test('guided post CSS and step bar script', () => {
  const css = readFileSync('src/styles.css', 'utf8'), js = readFileSync('src/app.js', 'utf8');
  for (const sel of ['.steps {', '.step {', '.step-num {', '.say {', '.stat {', '.post-end {']) assert.ok(css.includes(sel), sel);
  assert.match(css, /\.steps \{[^}]*position: sticky/, 'step bar sticks');
  assert.match(css, /\.step-num \{[^}]*position: sticky/, 'number stays beside its section');
  const print = css.slice(css.indexOf('@media print'));
  assert.match(print.slice(0, print.indexOf('\n}')), /\.steps/, 'step bar hidden in print');
  assert.ok(js.includes('[data-steps]'), 'script hooks the step bar');
  assert.match(css, /prefers-reduced-motion[\s\S]*scroll-behavior/, 'smooth scroll off for reduced motion');
});
test('wide section spacing only on guided posts; print keeps stat links; anchors clear the step bar', () => {
  const css = readFileSync('src/styles.css', 'utf8');
  assert.ok(!/\n\.post-body \{ gap: clamp/.test(css), 'plain .post-body keeps its paragraph gap');
  assert.match(css, /\.post-body\.guided \{[^}]*gap: clamp/);
  assert.ok(site.read('blog/full-post/index.html').includes('<article class="post-body guided">'));
  assert.ok(site.read('blog/ai-safety/index.html').includes('class="post-body hub-intro"'));
  assert.ok(!site.read('blog/minimal-post/index.html').includes('post-body guided'));
  const print = css.slice(css.indexOf('@media print'));
  assert.match(print.slice(0, print.indexOf('\n}')), /\.stat a \{ color: #000/);
  assert.match(css, /html:has\(\.steps\) \{ scroll-padding-top/);
});

test('step bar script marks the current chip and scrolls only the row', () => {
  const js = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const steps = js.slice(js.indexOf('[data-steps]'));
  assert.ok(steps.includes("'aria-current', 'true'"), 'current chip uses aria-current="true"');
  assert.ok(!steps.includes('scrollIntoView'), 'no scrollIntoView, which can move the whole page on some browsers');
});

test('Facebook Page and contact email appear in the footer, about page and brand data', () => {
  const fb = 'https://www.facebook.com/profile.php?id=61597717125762', mail = 'mailto:watchmivvi@gmail.com';
  const home = site.read('index.html'), about = site.read('about/index.html');
  const footer = home.slice(home.indexOf('<footer'));
  assert.ok(footer.includes(`href="${fb}"`), 'footer links the Facebook Page');
  assert.ok(footer.includes(`href="${mail}"`), 'footer has the email');
  assert.ok(about.includes(`href="${mail}"`), 'about page has the email');
  const org = jsonld(home).find(j => j['@type'] === 'Organization');
  assert.ok(org.sameAs.includes(fb));
  assert.equal(org.email, 'watchmivvi@gmail.com');
  const md = site.read('about.md');
  assert.ok(md.includes(fb) && md.includes('watchmivvi@gmail.com'), 'plain-text about lists both');
});

test('posts outside a hub link to other posts under "Keep reading"', () => {
  const h = site.read('blog/minimal-post/index.html');
  const more = h.slice(h.indexOf('id="more-title"'));
  assert.ok(h.includes('<h2 id="more-title">Keep reading</h2>'), 'section shown');
  assert.ok(more.includes('href="/blog/full-post/"'), 'links a same-topic post');
  assert.ok(!more.includes('href="/blog/minimal-post/"'), 'never links itself');
});
test('quick answers page includes the blog posts\' answers', () => {
  const h = site.read('answers/index.html');
  assert.ok(h.includes('Can scammers clone a voice?'));
  assert.ok(h.includes('href="/blog/full-post/"'), 'links the post');
  const faq = jsonld(h).find(j => j['@type'] === 'FAQPage');
  assert.ok(faq.mainEntity.some(q => q.name === 'Can scammers clone a voice?'));
});
test('llms.txt groups guides by topic', () => {
  assert.match(site.read('llms.txt'), /## Guides: AI\n[\s\S]*blog\/full-post\.md/);
});
test('plain-text copy turns stat and warning blocks into quotes', () => {
  const md = site.read('blog/full-post.md');
  assert.ok(!md.includes(':::'), md);
});
test('AI disclosure sits at the end, after the article, just above the sources', () => {
  const h = site.read('blog/full-post/index.html');
  const d = h.indexOf('class="disclosure"');
  assert.ok(d > h.indexOf('<article class="post-body'), 'disclosure should come after the article');
  assert.ok(d < h.indexOf('id="src-title"'), 'disclosure should come before the sources');
  assert.ok(d > h.indexOf('</article>'));
});

test('watch player: a quick close-then-open does not close the new reel', () => {
  const js = readFileSync('src/app.js', 'utf8');
  const pop = js.slice(js.indexOf("addEventListener('popstate'"));
  assert.ok(js.includes('undoing = true'), 'close marks its history.back() as pending');
  assert.match(pop.slice(0, 300), /if \(undoing\)/, 'popstate from our own back() is not treated as the user pressing Back');
});
test('watch player: after a reload, the reel that was open comes back, so Back closes it', () => {
  const js = readFileSync('src/app.js', 'utf8');
  assert.match(js, /history\.pushState\(\{ watch: tile\.getAttribute\('href'\) \}/, 'history remembers which reel was open');
  assert.ok(js.includes('history.state?.watch'), 'page checks for a player left open before a reload');
});
test('watch player: closing returns focus to the tile you tapped, not the last "Next reel"', () => {
  const js = readFileSync('src/app.js', 'utf8');
  const close = js.slice(js.indexOf("watch.addEventListener('close'"));
  assert.match(close.slice(0, 300), /opener\?\.focus\(\{ preventScroll: true \}\)/);
});

test('blog page: one filter button per tag in use, with its count, and no hub button', () => {
  const html = site.read('blog/index.html');
  assert.match(html, /data-tag="" aria-pressed="true">All <span class="chip-n">3<\/span>/);
  assert.match(html, /data-tag="tech" aria-pressed="false">Tech &amp; AI <span class="chip-n">3<\/span>/);
  assert.match(html, /data-tag="money" aria-pressed="false">Money <span class="chip-n">3<\/span>/);
  assert.ok(!html.includes('data-tag="food"'), 'a tag no post uses gets no button');
  assert.ok(!html.includes('href="/blog/ai-safety/"'), 'the hub is no longer a button on the blog page');
});
test('blog page: filters are hidden until the script runs, so without JavaScript every post shows', () => {
  const html = site.read('blog/index.html');
  assert.match(html, /<div class="blog-tools" data-blog-filter hidden>/);
  assert.equal((html.match(/<li data-tags="/g) || []).length, 3);
  assert.ok(!/<li[^>]*hidden/.test(html));
});
test('post cards: colored by the first tag, with its tags and searchable text', () => {
  const html = site.read('blog/index.html');
  assert.match(html, /<li data-tags="tech money" data-text="[^"]*tech &amp; ai money"><article class="card c-teal">/);
  assert.ok(!html.includes('<span class="tag">Blog</span>'));
});
test('post page: tags link to the filtered blog list, and go into JSON-LD and the Markdown copy', () => {
  const html = site.read('blog/full-post/index.html');
  assert.ok(html.includes('<a class="tag" href="/blog/#tech">Tech &amp; AI</a>'));
  assert.equal(jsonld(html).find(j => j['@type'] === 'BlogPosting').keywords, 'Tech & AI, Money');
  assert.ok(site.read('blog/full-post.md').includes('- Tags: Tech & AI, Money'));
});
test('blog filter script: reads the tag from the address and keeps it there', () => {
  const js = site.read('app.js');
  assert.ok(js.includes('[data-blog-filter]') && js.includes("addEventListener('hashchange', fromHash)"));
  assert.ok(js.includes("history.replaceState(history.state, '', tag ? `#${tag}`"));
});

test('diagrams: the drawing goes into the page itself, with its caption, and the Markdown copy gets the caption', () => {
  const content = mkdtempSync(join(tmpdir(), 'mivvi-c-')), out = mkdtempSync(join(tmpdir(), 'mivvi-o-'));
  fsAll.cpSync('tests/fixtures/content', content, { recursive: true });
  fsAll.mkdirSync(join(content, 'blog/diagrams'));
  fsAll.writeFileSync(join(content, 'blog/diagrams/waves.svg'), '<?xml version="1.0"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" role="img" aria-labelledby="w-t"><title id="w-t">Two waves</title></svg>\n');
  fsAll.writeFileSync(join(content, 'blog/drawn.md'), ['---','title: Drawn','description: A post with a diagram.','published: 2026-01-01','topic: AI','tags:','  - science','---','Intro.','',':::diagram waves','Two waves **cancel** out.',':::',''].join('\n'));
  execFileSync('node', ['build.mjs'], { env: { ...process.env, CONTENT_DIR: content, OUT_DIR: out }, stdio: 'pipe' });
  const h = fsAll.readFileSync(join(out, 'blog/drawn/index.html'), 'utf8');
  assert.match(h, /<figure class="diagram"><div class="diagram-art"><svg [^>]*role="img"[^>]*><title id="w-t">Two waves<\/title><\/svg><\/div><figcaption>Two waves <strong>cancel<\/strong> out\.<\/figcaption><\/figure>/);
  assert.ok(!h.includes('<?xml') && !h.includes('data-diagram'));
  assert.ok(fsAll.readFileSync(join(out, 'blog/drawn.md'), 'utf8').includes('> **Diagram:** Two waves **cancel** out.'));
});
test('diagrams: a PNG copy is served and listed for search engines (JSON-LD image and image sitemap)', () => {
  const content = mkdtempSync(join(tmpdir(), 'mivvi-c-')), out = mkdtempSync(join(tmpdir(), 'mivvi-o-'));
  fsAll.cpSync('tests/fixtures/content', content, { recursive: true });
  fsAll.mkdirSync(join(content, 'blog/diagrams/png'), { recursive: true });
  fsAll.writeFileSync(join(content, 'blog/diagrams/waves.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" role="img"><title>W</title></svg>');
  fsAll.writeFileSync(join(content, 'blog/diagrams/png/waves.png'), 'png');
  fsAll.writeFileSync(join(content, 'blog/drawn.md'), ['---','title: Drawn','description: D.','published: 2026-01-01','topic: AI','tags:','  - science','---',':::diagram waves','Cap.',':::',''].join('\n'));
  execFileSync('node', ['build.mjs'], { env: { ...process.env, CONTENT_DIR: content, OUT_DIR: out }, stdio: 'pipe' });
  assert.ok(fsAll.existsSync(join(out, 'blog/diagrams/waves.png')));
  const ld = jsonld(fsAll.readFileSync(join(out, 'blog/drawn/index.html'), 'utf8')).find(j => j['@type'] === 'BlogPosting');
  assert.ok(Array.isArray(ld.image) && ld.image.at(-1).endsWith('/blog/diagrams/waves.png'));
  assert.match(fsAll.readFileSync(join(out, 'sitemap.xml'), 'utf8'), /blog\/drawn\/<\/loc><lastmod>[^<]+<\/lastmod><image:image><image:loc>[^<]+\/blog\/diagrams\/waves\.png<\/image:loc><\/image:image><\/url>/);
});
test('diagrams: a missing drawing stops the build and names the file', () => {
  const content = mkdtempSync(join(tmpdir(), 'mivvi-c-')), out = mkdtempSync(join(tmpdir(), 'mivvi-o-'));
  fsAll.cpSync('tests/fixtures/content', content, { recursive: true });
  fsAll.writeFileSync(join(content, 'blog/undrawn.md'), ['---','title: Undrawn','description: D.','published: 2026-01-01','topic: AI','tags:','  - science','---',':::diagram nope',':::',''].join('\n'));
  assert.throws(() => execFileSync('node', ['build.mjs'], { env: { ...process.env, CONTENT_DIR: content, OUT_DIR: out }, stdio: 'pipe' }), (e) => String(e.stderr).includes('content/blog/diagrams/nope.svg'));
});
test('diagrams: every drawing used by a real post exists and is labeled for screen readers', () => {
  const dir = 'content/blog/diagrams';
  for (const f of fsAll.readdirSync(dir).filter(f => f.endsWith('.svg'))) {
    const svg = fsAll.readFileSync(join(dir, f), 'utf8');
    assert.match(svg, /role="img"/, f); assert.match(svg, /<title id=/, f); assert.match(svg, /<desc id=/, f);
  }
  const used = fsAll.readdirSync('content/blog').filter(f => f.endsWith('.md')).flatMap(f => [...fsAll.readFileSync(join('content/blog', f), 'utf8').matchAll(/^:::diagram\s+(\S+)/gm)].map(m => m[1]));
  assert.ok(used.length >= 5);
  for (const n of used) { assert.ok(fsAll.existsSync(join(dir, `${n}.svg`)), n); assert.ok(fsAll.existsSync(join(dir, 'png', `${n}.png`)), `${n}.png: run node scripts/diagram-png.mjs ${n}`); }
});

test('newsletter signup is off until a form is connected, then shows once on posts and reels', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mivvi-news-'));
  const off = join(dir, 'off.json'), on = join(dir, 'on.json');
  writeFileSync(off, '{"formId":"","emailField":""}');
  writeFileSync(on, '{"formId":"FORM123","emailField":"entry.42"}');
  const pages = ['blog/full-post/index.html', 'reels/i5-failed-i9/index.html'];
  const without = build({ DATA_ROOT: dataRoot, NEWSLETTER_FILE: off });
  for (const p of pages) assert.ok(!without.read(p).includes('data-signup'), p);
  const withForm = build({ DATA_ROOT: dataRoot, NEWSLETTER_FILE: on });
  for (const p of pages) {
    const h = withForm.read(p);
    assert.equal(h.split('data-signup').length - 1, 1, p);
    assert.ok(h.includes('action="https://docs.google.com/forms/d/e/FORM123/formResponse"'), p);
    assert.match(h, /name="entry\.42" type="email" required/);
  }
});
