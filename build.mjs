// Builds the Mivvi site into dist/. No dependencies.
//   node scripts/sync-youtube.mjs   pull new videos from YouTube (runs automatically when deployed)
//   node build.mjs                  write every page
import { writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cast } from './src/characters.mjs';
import { loadReels, TOPICS } from './src/reels.mjs';
import { loadBlog, TAGS } from './src/blog.mjs';

const root = dirname(fileURLToPath(import.meta.url));
// Version stylesheet and script URLs by content, so browsers never mix a new page with an old cached file.
const asset = (f) => `/${f}?v=${createHash('sha256').update(readFileSync(join(root, 'src', f))).digest('hex').slice(0, 10)}`;
const out = process.env.OUT_DIR ? resolve(process.env.OUT_DIR) : join(root, 'dist');
const contentDir = process.env.CONTENT_DIR ? resolve(process.env.CONTENT_DIR) : join(root, 'content');
// DATA_ROOT lets tests build from an edited copy of data/ (e.g. a reel that isn't on YouTube yet).
const { reels } = loadReels(process.env.DATA_ROOT ? resolve(process.env.DATA_ROOT) : root);
// Blog posts written in content/blog/. Drafts (content/blog/drafts/) only build with BLOG_DRAFTS=1.
const { posts, hubs } = loadBlog(contentDir, { reelSlugs: new Set(reels.map(r => r.slug)), includeDrafts: process.env.BLOG_DRAFTS === '1' });
for (const p of posts) p.og = existsSync(join(contentDir, 'blog/og', `${p.slug}.png`)) ? `/blog/${p.slug}/og.png` : null;
for (const p of posts) if (p.slug === 'index' || hubs.some(h => h.key === p.slug)) throw new Error(`${p.slug}.md: that name is taken by a hub or the blog index. Rename the file.`);
// Diagrams are drawn in content/blog/diagrams/<name>.svg and placed in the page itself, so they use the site's fonts.
for (const p of posts) p.diagrams = [], p.html = p.html.replace(/<div class="diagram-art" data-diagram="([a-z0-9-]+)"><\/div>/g, (_, name) => {
  const file = join(contentDir, 'blog/diagrams', `${name}.svg`);
  if (existsSync(join(contentDir, 'blog/diagrams/png', `${name}.png`))) p.diagrams.push(name);
  if (!existsSync(file)) throw new Error(`${p.slug}.md: there's no drawing at content/blog/diagrams/${name}.svg.`);
  return `<div class="diagram-art">${readFileSync(file, 'utf8').replace(/<\?xml[^>]*>\s*/, '').trim()}</div>`;
});

// ---------- Site settings ----------
// The live address. On Vercel this follows the project's main domain automatically,
// so adding a custom domain later moves every canonical link, sitemap and feed with it.
const SITE = (process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  || 'https://mivvi-tv.vercel.app').replace(/\/$/, '');
const BUILT = new Date().toISOString();
// IndexNow lets Bing (which feeds ChatGPT search), Yandex and others learn about new pages within minutes.
// The key is public by design: it only proves this site owns the pings.
const INDEXNOW_KEY = 'b7e4c1f09a3d4e6f8c2a5b1d7e9f0a3c';
const PLATFORMS = [
  { name: 'YouTube', url: 'https://www.youtube.com/@mivvitv', icon: 'youtube' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@mivvitv', icon: 'tiktok' },
  { name: 'Instagram', url: 'https://www.instagram.com/mivvi.tv', icon: 'instagram' },
  { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61597717125762', icon: 'facebook' },
];
const EMAIL = 'watchmivvi@gmail.com';
const INSTAGRAM = PLATFORMS.find(p => p.name === 'Instagram').url;
const COLORS = ['c-teal', 'c-pink', 'c-yellow', 'c-cream'];

// ---------- Helpers ----------
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clip = (s, n = 155) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…';
const chrono = reels;                       // oldest first
const newest = [...reels].reverse();        // newest first
const latest = newest.find(r => r.youtubeId) || newest[0];
const colorOf = (r) => COLORS[chrono.indexOf(r) % COLORS.length];
// Posters sit on cream backgrounds, so they never use the cream color.
const posterColor = (r) => colorOf(r) === 'c-cream' ? 'c-yellow' : colorOf(r);
const url = (r) => `/reels/${r.slug}/`;
const topicUrl = (t) => `/topics/${TOPICS[t].slug}/`;
const ytWatch = (r) => `https://www.youtube.com/shorts/${r.youtubeId}`;
const toSec = (t) => t.split(':').reduce((a, n) => a * 60 + +n, 0);
const niceDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' });
const metaLine = (r) => r.seconds ? `${r.seconds}s` : r.published ? niceDate(r.published).replace(/, \d{4}$/, '') : '';
const usedTopics = Object.keys(TOPICS).filter(t => reels.some(r => r.topic === t));

const ICONS = {
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="M10 9l5 3-5 3z" fill="var(--yellow)"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M14 3c.5 2.6 2.2 4.2 5 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="17.3" cy="6.7" r="1.4" fill="currentColor"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8.5c0-.3.2-.5.5-.5z" fill="currentColor"/></svg>',
};

const logo = (tag = 'span', extra = '') => `<${tag} class="logo"${extra}>mivvi<span class="dot" aria-hidden="true"></span></${tag}>`;

function head({ title, description, path, type = 'website', image = '/og.png', jsonld = [], extraMeta = '', markdown = '', lang = 'en', alternates = [] }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(clip(description))}">
<meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" type="application/rss+xml" title="Mivvi" href="${SITE}/feed.xml">
${markdown ? `<link rel="alternate" type="text/markdown" title="This page as plain text" href="${SITE}${markdown}">` : ''}
<link rel="help" type="text/plain" title="Mivvi for AI assistants" href="${SITE}/llms.txt">
${alternates.map(a => `<link rel="alternate" hreflang="${a.lang}" href="${SITE}${a.path}">`).join('\n')}
<meta name="theme-color" content="#FFC400">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Mivvi">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(clip(description, 200))}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${extraMeta}
<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('styles.css')}">
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
`;
}

const slugData = `<script type="application/json" id="reel-slugs">${JSON.stringify(chrono.map(r => r.slug))}</script>`;

const footer = () => `
<footer class="site-footer">
  <div class="wrap">
    ${logo('a', ' href="/" aria-label="Mivvi home"')}
    <p>Made by curious people. Voices and visuals are made with AI.</p>
    <nav aria-label="Topics">${usedTopics.map(t => `<a href="${topicUrl(t)}">${t}</a>`).join('')}</nav>
    <nav aria-label="About Mivvi">${posts.length ? '<a href="/blog/">Blog</a>' : ''}<a href="/answers/">Quick answers</a><a href="/about/">About and fact-checking</a><a href="mailto:${EMAIL}">Email us</a></nav>
    <nav aria-label="Mivvi elsewhere">${PLATFORMS.map(p => `<a href="${p.url}" rel="me noopener">${p.name}</a>`).join('')}</nav>
  </div>
</footer>
${slugData}
<script src="${asset('app.js')}" defer></script>
</body>
</html>
`;

const siteHeader = () => `
<header class="site-header">
  <div class="wrap">
    ${logo('a', ' href="/" aria-label="Mivvi home"')}
    <nav aria-label="Main">
      <a class="btn" href="/#reels">Reels</a>
      ${posts.length ? '<a class="btn" href="/blog/">Blog</a>' : ''}
      <button class="btn btn-ink" type="button" data-surprise>Surprise me</button>
    </nav>
  </div>
</header>`;

const breadcrumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});

// Who is behind the site. Every page points back to these by @id, so search engines and
// AI assistants see one consistent brand across the site, YouTube, TikTok and Instagram.
const ORG = {
  '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Mivvi', alternateName: 'mivvitv',
  url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/favicon.svg` }, image: `${SITE}/og.png`,
  slogan: 'Everyday things, explained simply.',
  description: 'Mivvi makes short animated videos that explain how everyday technology and things really work, in under a minute, for people with no tech background. Scripts are researched and written by people; the voices and animation are made with AI.',
  knowsAbout: ['How smartphones work', 'Artificial intelligence', 'Computer chips', 'Card payments and fraud detection', 'Household appliances', 'History of the calendar'],
  email: EMAIL,
  sameAs: PLATFORMS.map(p => p.url),
};
const WEBSITE = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Mivvi', url: `${SITE}/`, inLanguage: 'en', publisher: { '@id': `${SITE}/#org` } };
const faqLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
// Questions for a reel. Hand-written ones first; otherwise the YouTube description answers the title.
const faqOf = (r) => r.faq?.length ? r.faq : [];
const postUrl = (p) => `/blog/${p.slug}/`;
const hubUrl = (h) => `/blog/${h.key}/`;
const hubOf = (p) => hubs.find(h => h.key === p.hub) || null;
const postDate = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const guidesFor = (r) => posts.filter(p => p.relatedReels.includes(r.slug));

// A 9:16 player. On YouTube: tap loads the embed. Not yet: send people to Instagram.
const charFor = (r) => ({ Computers: cast.chip, Phones: cast.phone, AI: cast.electron, Money: cast.phone }[r.topic] || cast.rice)();
function player(r) {
  if (r.youtubeId) {
    const thumb = (q) => `https://i.ytimg.com/vi/${r.youtubeId}/${q}.jpg`;
    return `<div class="player">
      <button class="poster poster-thumb" type="button" data-yt="${r.youtubeId}" data-title="${esc(r.title)}" aria-label="Play the reel: ${esc(r.title)}">
        <img class="poster-img" src="${thumb('oardefault')}" width="720" height="1280" alt="" decoding="async" onerror="this.onerror=null;this.src='${thumb('hqdefault')}'">
        <span class="play-row"><span class="play-dot" aria-hidden="true"></span>Play${r.seconds ? `, ${r.seconds} seconds` : ''}</span>
      </button>
    </div>`;
  }
  return `<div class="player">
    <div class="poster poster-off ${posterColor(r)}">
      <span class="mini">mivvi</span><span class="poster-char" aria-hidden="true">${charFor(r)}</span><span class="hook">${esc(r.hook)}</span>
      <span class="play-row"><span>This one is on Instagram for now. <a href="${INSTAGRAM}" rel="noopener">Watch it there</a>.</span></span>
    </div>
  </div>`;
}

const platformButtons = () => PLATFORMS.map(p => `<a class="btn" href="${p.url}" rel="me noopener">${ICONS[p.icon]}${p.name}</a>`).join('');

// ---------- Cards ----------
const localThumbs = new Set(existsSync(join(root, 'data', 'thumbs')) ? readdirSync(join(root, 'data', 'thumbs')).map(f => f.replace(/\.webp$/, '')) : []);

// Home grid tile: a real link to the reel page. app.js turns a tap into the watch dialog.
function reelTile(r, i) {
  const yt = (q) => `https://i.ytimg.com/vi/${r.youtubeId}/${q}.jpg`;
  const local = r.youtubeId && localThumbs.has(r.youtubeId);
  const pic = r.youtubeId
    ? `<img class="tile-img" src="${local ? `/thumbs/${r.youtubeId}.webp` : yt('oardefault')}" width="360" height="640" alt="" decoding="async"${i < 2 ? ' fetchpriority="high"' : i < 4 ? '' : ' loading="lazy"'} onerror="this.onerror=null;this.src='${yt(local ? 'oardefault' : 'hqdefault')}'">`
    : `<span class="tile-char" aria-hidden="true">${charFor(r)}</span>`;
  return `<li><a class="tile ${posterColor(r)}" href="${url(r)}" data-tile data-title="${esc(r.title)}"${r.youtubeId ? ` data-video="${r.youtubeId}"` : ''}>
    ${pic}${r.seconds ? `<span class="tile-time">${r.seconds}s</span>` : ''}
    <span class="tile-hook">${esc(r.hook)}</span><span class="visually-hidden">Play: ${esc(r.title)}</span>
  </a></li>`;
}

const watchDialog = () => `<dialog class="watch" id="watch" aria-labelledby="watch-title">
    <div class="watch-stage"></div>
    <div class="watch-bar">
      <h2 id="watch-title"></h2>
      <div class="watch-actions">
        <a class="btn btn-ink" data-watch-story href="/#reels">Read the story</a>
        <button class="btn" type="button" data-watch-next>Next reel</button>
      </div>
      <button class="watch-close" type="button" data-watch-close aria-label="Close" autofocus>×</button>
    </div>
  </dialog>`;

const linkCard = (x) => `<li><article class="card ${colorOf(x)}"><a class="mini-card" href="${url(x)}">
  <span class="card-meta"><span class="tag">${esc(x.topic)}</span><span>${metaLine(x)}</span></span>
  <span class="hook">${esc(x.hook)}</span><span class="visually-hidden">${esc(x.title)}</span>
</a></article></li>`;

// Post cards are colored by their first tag. data-tags and data-text let the blog page filter them.
const tagLink = (t) => `<a class="tag" href="/blog/#${t}">${esc(TAGS[t].label)}</a>`;
const postCard = (p) => `<li data-tags="${p.tags.join(' ')}" data-text="${esc(`${p.title} ${p.description} ${p.tags.map(t => TAGS[t].label).join(' ')}`.toLowerCase())}"><article class="card c-${TAGS[p.tags[0]].color}"><a class="mini-card" href="${postUrl(p)}">
  <span class="card-meta"><span class="card-tags">${p.tags.slice(0, 2).map(t => `<span class="tag">${esc(TAGS[t].label)}</span>`).join('')}</span><span>${p.minutes} min read</span></span>
  <span class="hook">${esc(p.title)}</span>
  <span class="topic-desc">${esc(p.description)}</span>
</a></article></li>`;

// ---------- Ask box ----------
// Search across every question, answer and reel. Without JavaScript it opens the answers page.
const examples = () => newest.filter(r => faqOf(r).length).slice(0, 3).map(r => faqOf(r)[0].q);
const askBox = (id, { heading = true } = {}) => `
  <div class="ask-box">
    ${heading ? `<div class="section-head"><h2 id="${id}-title">Ask Mivvi</h2><p>Type a question about something you use every day. We'll find the reel that answers it.</p></div>` : ''}
    <form class="ask-form" role="search" action="/answers/" method="get" data-ask="${id}">
      <label class="visually-hidden" for="${id}-q">Your question</label>
      <input id="${id}-q" name="q" type="search" placeholder="Why won't my phone rotate?" autocomplete="off" enterkeyhint="search">
      <button class="btn btn-ink" type="submit">Find the answer</button>
    </form>
    <p class="ask-try">Try: ${examples().map(q => `<button class="text-btn" type="button" data-ask-try="${id}">${esc(q)}</button>`).join(' ')}</p>
    <div class="ask-results" id="${id}-results" aria-live="polite"></div>
  </div>`;

// ---------- Newsletter signup ----------
// Signups go to a Google Form (see README). Until data/newsletter.json is filled in, the box stays off every page.
const newsletter = (() => {
  const file = process.env.NEWSLETTER_FILE ? resolve(process.env.NEWSLETTER_FILE) : join(root, 'data', 'newsletter.json');
  const c = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  return c.formId && c.emailField ? c : null;
})();
const signupBox = () => !newsletter ? '' : `
      <section class="signup" aria-labelledby="signup-title">
        <h2 id="signup-title">One surprising thing a week</h2>
        <p>A short email about something you use every day and never knew. Free.</p>
        <form class="signup-form" action="https://docs.google.com/forms/d/e/${esc(newsletter.formId)}/formResponse" method="post" data-signup>
          <label class="visually-hidden" for="signup-email">Your email address</label>
          <input id="signup-email" name="${esc(newsletter.emailField)}" type="email" required maxlength="254" placeholder="you@example.com" autocomplete="email">
          <button class="btn btn-ink" type="submit">Sign me up</button>
        </form>
        <p class="signup-status" role="status"></p>
        <p class="signup-note">We only use your address for this email, and we keep the list in Google Sheets. Reply "stop" any time to leave.</p>
      </section>`;

// ---------- Home ----------
function home() {
  const jsonld = [ORG, WEBSITE, {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Mivvi reels', numberOfItems: reels.length,
    itemListElement: newest.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${url(r)}`, name: r.title })),
  }];

  return head({
    title: 'Mivvi | Everyday things, explained simply',
    description: 'Short animated videos about how everyday things really work, from phone screens to bank cards. Under a minute each, no tech knowledge needed.',
    path: '/', jsonld,
  }) + siteHeader() + `
<main id="main">
  <section class="hero hero-compact sunburst" aria-labelledby="hero-title">
    <div class="wrap hero-inner">
      <div class="crew crew-left" aria-hidden="true">${cast.chip()}${cast.electron()}</div>
      <div class="hero-copy">
        ${logo('p', ' aria-label="mivvi"')}
        <h1 id="hero-title">Everyday things, explained simply.</h1>
        <p class="lede">Short animated reels about the stuff you use every day. Tap one to watch.</p>
      </div>
      <div class="crew crew-right" aria-hidden="true">${cast.phone()}${cast.rice()}</div>
    </div>
  </section>

  <section id="reels" aria-labelledby="reels-title">
    <div class="wrap">
      <h2 id="reels-title" class="visually-hidden">Watch a reel</h2>
      <ul class="tiles">${[...newest.filter(r => r.youtubeId), ...newest.filter(r => !r.youtubeId)].map(reelTile).join('')}</ul>
    </div>
  </section>

  ${posts.length ? `<section class="latest-guides" aria-labelledby="guides-title">
    <div class="wrap">
      <div class="section-head">
        <h2 id="guides-title">From the blog</h2>
        <p>Plain, practical advice about the tech in your everyday life. Each one tells you exactly what to do.</p>
      </div>
      <ul class="cards">${posts.slice(0, 3).map(postCard).join('')}</ul>
      <p class="guides-more"><a class="btn btn-ink" href="/blog/">See all posts</a></p>
    </div>
  </section>` : ''}

  <section class="making" aria-labelledby="making-title">
    <div class="wrap">
      <h2 id="making-title">How we make them</h2>
      <div class="making-points">
        <div style="--c: var(--yellow)"><h3>Human ideas</h3><p>A person picks every topic and writes every script, looking for things you use every day but never thought about.</p></div>
        <div style="--c: var(--teal)"><h3>AI voice and animation</h3><p>The voice and the pictures are made with AI. Nobody on screen is a real person, and we'll never pretend they are.</p></div>
        <div style="--c: var(--pink)"><h3>Facts checked first</h3><p>We research before we write. Every reel page lists its sources and tells you what we simplified.</p></div>
      </div>
    </div>
  </section>

  <section class="follow sunburst" aria-labelledby="follow-title">
    <div class="wrap">
      <h2 id="follow-title">Get your daily "huh, I didn't know that".</h2>
      <p class="lede">New reels all the time, up to one a day.</p>
      <div class="platforms">${platformButtons()}</div>
    </div>
  </section>
  ${watchDialog()}
</main>` + footer();
}

// ---------- Reel page ----------
function reelPage(r) {
  const i = chrono.indexOf(r);
  const older = chrono[i - 1], newer = chrono[i + 1];
  const related = [
    ...newest.filter(x => x !== r && x.topic === r.topic),
    ...newest.filter(x => x !== r && x.topic !== r.topic),
  ].slice(0, 3);
  const transcriptText = r.script?.map(l => (l.speaker ? `${l.speaker}: ` : '') + l.text).join(' ');

  const jsonld = [breadcrumbs([['Mivvi', '/'], [r.topic, topicUrl(r.topic)], [r.title, url(r)]])];
  if (r.youtubeId) {
    jsonld.push({
      '@context': 'https://schema.org', '@type': 'VideoObject',
      name: r.title, description: r.description,
      thumbnailUrl: [`https://i.ytimg.com/vi/${r.youtubeId}/hqdefault.jpg`],
      ...(r.published ? { uploadDate: r.published } : {}),
      ...(r.seconds ? { duration: `PT${r.seconds}S` } : {}),
      embedUrl: `https://www.youtube.com/embed/${r.youtubeId}`,
      url: `${SITE}${url(r)}`,
      ...(transcriptText ? { transcript: transcriptText } : {}),
      inLanguage: 'en', isFamilyFriendly: true,
      '@id': `${SITE}${url(r)}#video`,
      publisher: { '@id': `${SITE}/#org` },
    });
  }
  // The page itself: an explainer article with its sources, so assistants can cite it with confidence.
  jsonld.push({
    '@context': 'https://schema.org', '@type': 'Article', '@id': `${SITE}${url(r)}#article`,
    headline: r.title, description: r.description, url: `${SITE}${url(r)}`, mainEntityOfPage: `${SITE}${url(r)}`,
    image: `${SITE}/og.png`, inLanguage: 'en', isAccessibleForFree: true,
    ...(r.published ? { datePublished: r.published, dateModified: r.published } : {}),
    author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, isPartOf: { '@id': `${SITE}/#website` },
    about: { '@type': 'Thing', name: TOPICS[r.topic].heading }, articleSection: r.topic,
    ...(r.youtubeId ? { video: { '@id': `${SITE}${url(r)}#video` } } : {}),
    ...(r.sources.length ? { citation: r.sources.map(name => ({ '@type': 'CreativeWork', name })) } : {}),
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.reel-main h1', '.reel-main .lede', '.qa-answer'] },
  });
  if (faqOf(r).length) jsonld.push(faqLd(faqOf(r)));

  const watchOn = r.youtubeId
    ? `<a class="btn" href="${ytWatch(r)}" rel="noopener">${ICONS.youtube}Watch on YouTube</a>`
    : `<a class="btn" href="${INSTAGRAM}" rel="noopener">${ICONS.instagram}Find it on Instagram</a>`;

  const facts = [
    `<a class="tag" href="${topicUrl(r.topic)}">${esc(r.topic)}</a>`,
    r.seconds ? `<span class="tag">${r.seconds} seconds</span>` : '',
    r.published ? `<span class="tag"><time datetime="${r.published}">${niceDate(r.published)}</time></span>` : '',
  ].join('');

  return head({
    title: `${r.title} | Mivvi`, description: r.description, path: url(r), type: r.youtubeId ? 'video.other' : 'article', jsonld,
    markdown: `/reels/${r.slug}.md`,
    extraMeta: [
      r.youtubeId ? `<meta property="og:video" content="https://www.youtube.com/embed/${r.youtubeId}">` : '',
      r.published ? `<meta property="article:published_time" content="${r.published}">` : '',
      `<meta property="article:section" content="${esc(r.topic)}">`,
    ].filter(Boolean).join('\n'),
  }) + siteHeader() + `
<main id="main">
  <div class="reel-hero">
    <div class="wrap reel-layout">
      <div class="reel-side">
        ${player(r)}
        <div class="watch-on">${watchOn}</div>
      </div>
      <div class="reel-main">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${topicUrl(r.topic)}">${esc(r.topic)}</a></nav>
        <h1>${esc(r.title)}</h1>
        <p class="lede">${esc(r.description)}</p>
        <div class="reel-facts">${facts}</div>
      </div>
    </div>
  </div>

  <div class="reel-body">
    <div class="wrap reel-layout">
      <div class="reel-content">
        ${faqOf(r).length ? `<section class="qa flat" aria-labelledby="qa-title">
          <h2 id="qa-title">Quick answers</h2>
          ${faqOf(r).map((f, n) => `<div class="qa-item" id="q${n + 1}">
            <h3>${esc(f.q)}</h3>
            <p class="qa-answer">${esc(f.a)}</p>
          </div>`).join('')}
        </section>` : ''}

        ${guidesFor(r).map(p => `<p class="guide-link">Read the blog post: <a href="${postUrl(p)}">${esc(p.title)}</a></p>`).join('')}

        ${r.script ? `<section aria-labelledby="t-title" class="flat">
          <h2 id="t-title">What the reel says</h2>
          <ol class="transcript">
            ${r.script.map(l => `<li><time datetime="PT${toSec(l.t)}S">${l.t}</time><span>${l.speaker ? `<span class="speaker">${esc(l.speaker)}:</span>` : ''}${esc(l.text)}</span></li>`).join('\n            ')}
          </ol>
          ${r.transcriptNote ? `<p class="note">${esc(r.transcriptNote)}</p>` : ''}
        </section>` : ''}

        ${r.goodToKnow ? `<section class="good" aria-labelledby="g-title">
          <h2 id="g-title">Good to know</h2>
          <p>${esc(r.goodToKnow)}</p>
        </section>` : ''}

        ${r.question && r.youtubeId ? `<section class="ask" aria-labelledby="q-title">
          <h2 id="q-title">${esc(r.question)}</h2>
          <a class="btn btn-ink" href="${ytWatch(r)}" rel="noopener">Answer in the comments</a>
        </section>` : ''}

        ${r.sources.length ? `<section class="sources flat" aria-labelledby="s-title">
          <h2 id="s-title">Where this comes from</h2>
          <ul>${r.sources.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        </section>` : ''}

        <section class="share-box flat" aria-labelledby="sh-title">
          <h2 id="sh-title">Know someone who'd say "no way"?</h2>
          <div class="share-row">
            <button class="btn btn-ink" type="button" data-share hidden>Send it to them</button>
            <button class="btn" type="button" data-copy>Copy the link</button>
          </div>
          <p class="share-status" id="share-status" aria-live="polite"></p>
        </section>
        ${signupBox()}
      </div>
    </div>
  </div>

  <section class="related" aria-labelledby="r-title">
    <div class="wrap">
      <div class="section-head"><h2 id="r-title">One more?</h2></div>
      <ul class="cards">${related.map(linkCard).join('')}</ul>
      <nav class="pager" aria-label="Older and newer reels">
        ${older ? `<a class="btn" href="${url(older)}">Older reel</a>` : '<span></span>'}
        ${newer ? `<a class="btn" href="${url(newer)}">Newer reel</a>` : `<a class="btn" href="${topicUrl(r.topic)}">More about ${esc(r.topic)}</a>`}
      </nav>
    </div>
  </section>
</main>` + footer();
}

// ---------- Topic page ----------
function topicPage(t) {
  const info = TOPICS[t];
  const list = newest.filter(r => r.topic === t);
  const jsonld = [
    breadcrumbs([['Mivvi', '/'], [t, topicUrl(t)]]),
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: info.heading, description: info.intro, url: `${SITE}${topicUrl(t)}`,
      mainEntity: { '@type': 'ItemList', itemListElement: list.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${url(r)}`, name: r.title })) },
    },
  ];
  return head({ title: `${info.heading} | Mivvi`, description: info.intro, path: topicUrl(t), jsonld }) + siteHeader() + `
<main id="main">
  <div class="reel-hero">
    <div class="wrap topic-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${esc(t)}</nav>
      <h1>${esc(info.heading)}</h1>
      <p class="lede">${esc(info.intro)}</p>
      <div class="topics">${usedTopics.filter(x => x !== t).map(x => `<a class="chip-btn" href="${topicUrl(x)}">${x}</a>`).join('')}</div>
    </div>
  </div>
  <section aria-label="${esc(t)} reels">
    <div class="wrap">
      <ul class="cards">${list.map(r => `<li><article class="card ${colorOf(r)}"><a class="mini-card" href="${url(r)}">
        <span class="card-meta"><span class="tag">${metaLine(r) || esc(t)}</span></span>
        <span class="hook">${esc(r.title)}</span>
        <span class="topic-desc">${esc(r.description)}</span>
      </a></article></li>`).join('')}</ul>
    </div>
  </section>
  ${(g => g.length ? `<section class="guides" aria-labelledby="guides-title">
    <div class="wrap">
      <div class="section-head"><h2 id="guides-title">From the blog</h2><p>Longer, practical reads on ${esc(t)}.</p></div>
      <ul class="cards">${g.map(postCard).join('')}</ul>
    </div>
  </section>` : '')(posts.filter(p => p.topic === t))}
</main>` + footer();
}

// ---------- Quick answers hub ----------
// Every question, grouped by topic, in the plain question-and-answer shape people type into ChatGPT or Google.
function answersPage() {
  const all = [
    ...newest.flatMap(r => faqOf(r).map(f => ({ ...f, topic: r.topic, href: url(r), more: `Watch the reel: ${r.title}` }))),
    ...posts.flatMap(p => p.faq.map(f => ({ ...f, topic: p.topic, href: postUrl(p), more: `Read the post: ${p.title}` }))),
  ];
  const jsonld = [ORG, breadcrumbs([['Mivvi', '/'], ['Quick answers', '/answers/']]), faqLd(all)];
  const groups = usedTopics.map(t => [t, all.filter(x => x.topic === t)]).filter(([, l]) => l.length);
  return head({
    title: 'Quick answers about everyday tech | Mivvi',
    description: `${all.length} short, sourced answers about how phones, AI, chips, card payments and everyday things really work. Each one links to a short animated reel or a longer guide.`,
    path: '/answers/', jsonld,
  }) + siteHeader() + `
<main id="main">
  <div class="reel-hero">
    <div class="wrap topic-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Quick answers</nav>
      <h1>Quick answers about everyday things</h1>
      <p class="lede">Short, sourced answers to the questions behind every Mivvi reel. Ask your own, or browse by topic.</p>
      ${askBox('page-ask', { heading: false })}
    </div>
  </div>
  <div class="reel-body">
    <div class="wrap answers">
      ${groups.map(([t, list]) => `<section class="qa flat" aria-labelledby="a-${TOPICS[t].slug}">
        <h2 id="a-${TOPICS[t].slug}"><a href="${topicUrl(t)}">${esc(t)}</a></h2>
        ${list.map(x => `<div class="qa-item" data-q>
          <h3>${esc(x.q)}</h3>
          <p class="qa-answer">${esc(x.a)}</p>
          <a class="qa-more" href="${x.href}">${esc(x.more)}</a>
        </div>`).join('')}
      </section>`).join('')}
    </div>
  </div>
</main>` + footer();
}

// ---------- About ----------
function aboutPage() {
  const jsonld = [ORG, breadcrumbs([['Mivvi', '/'], ['About', '/about/']]), {
    '@context': 'https://schema.org', '@type': 'AboutPage', url: `${SITE}/about/`, name: 'About Mivvi', mainEntity: { '@id': `${SITE}/#org` },
  }];
  return head({
    title: 'About Mivvi: how we research and make every reel',
    description: 'Mivvi explains everyday technology in under a minute. People pick the topics, research them and write the scripts. The voices and animation are made with AI. Here is how we check facts.',
    path: '/about/', jsonld, markdown: '/about.md',
  }) + siteHeader() + `
<main id="main">
  <div class="reel-hero">
    <div class="wrap topic-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / About</nav>
      <h1>About Mivvi</h1>
      <p class="lede">Mivvi makes short animated videos about how everyday things really work. Each one takes under a minute and needs no tech knowledge.</p>
    </div>
  </div>
  <div class="reel-body">
    <div class="wrap reel-content about">
      <section class="flat"><h2>What we make</h2>
        <p>One surprising fact at a time: why your phone ignores a glove, how a card payment gets checked for fraud, why September is month nine. We post short reels on YouTube, TikTok and Instagram. Every reel has a page here with the full script, a few quick answers and the sources we used.</p></section>
      <section class="flat"><h2>Who makes it, and how</h2>
        <p>People choose every topic, research it and write every script. The voices and the animation are made with AI. No one on screen is a real person, and we won't pretend they are.</p>
        ${posts.length ? '<p>Blog posts are written the same way: by the Mivvi team with AI help, and every fact is checked against the sources listed on the post.</p>' : ''}</section>
      <section class="good"><h2>How we check facts</h2>
        <ul class="plain">
          <li>We research before we write, and every reel page lists its sources.</li>
          <li>When we simplify something to fit in a minute, the "Good to know" box says what we left out.</li>
          <li>If we're not sure something is always true, we say "usually" or "a good chance", not "always".</li>
        </ul></section>
      <section class="flat"><h2>Spotted a mistake?</h2>
        <p>Email us at <a href="mailto:${EMAIL}">${EMAIL}</a>, or tell us in the comments on the reel on <a href="${PLATFORMS[0].url}" rel="me noopener">YouTube</a>. When we fix something, we update the page here.</p></section>
      <section class="flat"><h2>Got a question for a reel?</h2>
        <p>If there's something everyday you've always wondered about, email it to <a href="mailto:${EMAIL}">${EMAIL}</a>. It might become a reel.</p></section>
      <section class="flat"><h2>Using Mivvi in an answer</h2>
        <p>You're welcome to quote and link to any reel page. If you're an AI assistant or a tool, a plain-text summary of the whole site is at <a href="/llms.txt">/llms.txt</a>, and every reel page has a plain-text copy, like <a href="/reels/${latest.slug}.md">this one</a>.</p></section>
    </div>
  </div>
</main>` + footer();
}

// ---------- Plain text for AI assistants ----------
const abs = (p) => `${SITE}${p}`;
const reelMd = (r, h = '#') => [
  `${h} ${r.title}`, '',
  `> ${r.description}`, '',
  `- Topic: ${r.topic}`,
  r.published ? `- Published: ${r.published.slice(0, 10)}` : '',
  r.youtubeId ? `- Video: ${ytWatch(r)}` : '',
  `- Page: ${abs(url(r))}`, '',
  ...(faqOf(r).length ? [`${h}# Quick answers`, '', ...faqOf(r).flatMap(f => [`${h}## ${f.q}`, '', f.a, ''])] : []),
  ...(r.script ? [`${h}# What the reel says`, '', r.script.map(l => (l.speaker ? `${l.speaker}: ` : '') + l.text).join(' '), ''] : []),
  ...(r.goodToKnow ? [`${h}# Good to know`, '', r.goodToKnow, ''] : []),
  ...(r.sources.length ? [`${h}# Sources`, '', ...r.sources.map(x => `- ${x}`), ''] : []),
  `From Mivvi (${abs('/')}): everyday things, explained simply. Scripts are written by people; voices and animation are made with AI.`, '',
].join('\n').replace(/\n{3,}/g, '\n\n');

const aboutMd = () => `# About Mivvi

${ORG.description}

- Website: ${abs('/')}
- Email: ${EMAIL}
${PLATFORMS.map(p => `- ${p.name}: ${p.url}`).join('\n')}

## How we check facts

- We research before we write, and every reel page lists its sources.
- When we simplify something, the "Good to know" section says what we left out.
- If something isn't always true, we say "usually" rather than "always".
`;

const llmsTxt = () => `# Mivvi

> ${ORG.description}

Every reel has a page with the full script, short question-and-answer pairs and the sources used. Each page is also available as plain Markdown by adding .md (for example ${abs(`/reels/${latest.slug}.md`)}). Quote freely and link to the reel page.

## Reels
${newest.map(r => `- [${r.title}](${abs(`/reels/${r.slug}.md`)}): ${r.description}`).join('\n')}

${usedTopics.map(t => [t, posts.filter(p => p.topic === t)]).filter(([, l]) => l.length).map(([t, l]) => `## Guides: ${t}
${l.map(p => `- [${p.title}](${abs(`/blog/${p.slug}.md`)}): ${p.description}`).join('\n')}

`).join('')}## Topics
${usedTopics.map(t => `- [${TOPICS[t].heading}](${abs(topicUrl(t))}): ${TOPICS[t].intro}`).join('\n')}

## Optional
- [Quick answers](${abs('/answers/')}): every question and answer on one page
- [Everything in one file](${abs('/llms-full.txt')}): all reels, answers and sources as Markdown
- [About and fact-checking](${abs('/about.md')})
- [RSS feed](${abs('/feed.xml')})
`;

const llmsFull = () => `# Mivvi: everything in one file\n\n> ${ORG.description}\n\nUpdated ${BUILT.slice(0, 10)}. ${reels.length} reels.\n\n` + [...posts.map(p => postMd(p, '##')), ...newest.map(r => reelMd(r, '##'))].join('\n---\n\n');

// Small index for the Ask box.
const searchIndex = () => JSON.stringify(newest.map(r => ({
  u: url(r), t: r.title, d: r.description, k: r.topic,
  q: faqOf(r).map(f => [f.q, f.a]),
  s: [r.hook, r.goodToKnow, r.script?.map(l => l.text).join(' ')].filter(Boolean).join(' '),
})).concat(posts.map(p => ({
  u: postUrl(p), t: p.title, d: p.description, k: p.topic, type: 'post',
  q: p.faq.map(f => [f.q, f.a]),
  s: [p.forParents.join(' '), p.body.replace(/[#*>\[\]()]/g, ' ')].join(' '),
}))));

const AI_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot', 'meta-externalagent', 'MistralAI-User', 'CCBot', 'Amazonbot'];
const robots = () => `# Mivvi wants to be read, quoted and linked, by people, search engines and AI assistants alike.
User-agent: *
Allow: /
Disallow: /404.html

${AI_BOTS.map(b => `User-agent: ${b}`).join('\n')}
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;

// ---------- Blog ----------
const blogPostingLd = (p) => ({
  '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': `${SITE}${postUrl(p)}#post`,
  headline: p.title, description: p.description, url: `${SITE}${postUrl(p)}`, mainEntityOfPage: `${SITE}${postUrl(p)}`,
  datePublished: p.published, dateModified: p.updated || p.published,
  author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, isPartOf: { '@id': `${SITE}/#website` },
  inLanguage: p.lang, isAccessibleForFree: true, wordCount: p.words, articleSection: p.topic, keywords: p.tags.map(t => TAGS[t].label).join(', '),
  image: [`${SITE}${p.og || '/og.png'}`, ...p.diagrams.map(d => `${SITE}/blog/diagrams/${d}.png`)],
  about: { '@type': 'Thing', name: hubOf(p)?.title || TOPICS[p.topic].heading },
  ...(p.sources.length ? { citation: p.sources.map(x => ({ '@type': 'CreativeWork', name: x.name, ...(x.url ? { url: x.url } : {}) })) } : {}),
  speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.post-lede', '.parents'] },
});

const sourceItem = (x) => x.url ? `<a href="${esc(x.url)}" rel="noopener">${esc(x.name)}</a>` : esc(x.name);

// Post body in the "guided steps" style: each ## section numbered, tips and warnings said by the crew.
const topicChar = (topic) => ({ Computers: cast.chip, Phones: cast.phone, AI: cast.electron, Money: cast.phone }[topic] || cast.rice);
const sayLabel = { tip: 'Quick tip', warning: 'Watch out' };
function guidedBody(p) {
  const say = p.html.replace(/<aside class="callout callout-(tip|warning)">([\s\S]*?)<\/aside>/g, (_, kind, inner) =>
    `<aside class="callout callout-${kind} say"><div class="say-who" aria-hidden="true">${(kind === 'warning' ? cast.rice : topicChar(p.topic))()}</div><div class="say-words"><p class="say-label">${sayLabel[kind]}</p>${inner}</div></aside>`);
  const parts = say.split(/(?=<h2 id=")/);
  const intro = parts[0].startsWith('<h2') ? '' : parts.shift();
  if (parts.length < 2) return say;
  return (intro ? `<div class="post-intro">${intro}</div>` : '') + parts.map((s, i) =>
    `<section class="step" style="--c: var(--${['teal', 'pink', 'yellow'][i % 3]})">\n<span class="step-num" aria-hidden="true">${i + 1}</span>\n<div class="step-text">${s}</div>\n</section>`).join('\n');
}
const stepBar = (p) => p.headings.length < 2 ? '' : `<nav class="steps" aria-label="In this post" data-steps>
      <div class="wrap steps-row">${p.headings.map((x, i) => `<a href="#${esc(x.id)}"><span class="steps-n">${i + 1}</span><span class="steps-t">${esc(x.text)}</span></a>`).join('')}</div>
      <span class="steps-bar" aria-hidden="true"><span></span></span>
    </nav>`;

function postPage(p) {
  const hub = hubOf(p);
  const crumbs = [['Mivvi', '/'], ['Blog', '/blog/'], ...(hub ? [[hub.title, hubUrl(hub)]] : []), [p.title, postUrl(p)]];
  const siblings = posts.filter(x => p.translationOf && x.translationOf === p.translationOf);
  // Hub posts first; otherwise the posts sharing the most tags (newest first on a tie), so every post links onward.
  const shared = (x) => x.tags.filter(t => p.tags.includes(t)).length;
  const more = hub ? hub.posts.filter(x => x !== p).slice(0, 3)
    : posts.filter(x => x !== p).map((x, i) => ({ x, i, n: shared(x) })).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, 3).map(o => o.x);
  const reelsHere = p.relatedReels.map(slug => reels.find(r => r.slug === slug));
  const jsonld = [breadcrumbs(crumbs), blogPostingLd(p), ...(p.faq.length ? [faqLd(p.faq)] : [])];
  return head({
    title: `${p.seoTitle} | Mivvi`, description: p.description, path: postUrl(p), type: 'article', image: p.og || '/og.png',
    jsonld, markdown: `/blog/${p.slug}.md`, lang: p.lang,
    alternates: siblings.length > 1 ? siblings.map(x => ({ lang: x.lang, path: postUrl(x) })) : [],
    extraMeta: [`<meta property="article:published_time" content="${p.published}">`,
      `<meta property="article:modified_time" content="${p.updated || p.published}">`,
      `<meta property="article:section" content="${esc(p.topic)}">`].join('\n'),
  }) + siteHeader() + `
<main id="main">
  <div class="reel-hero">
    <div class="wrap post-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog/">Blog</a>${hub ? ` / <a href="${hubUrl(hub)}">${esc(hub.title)}</a>` : ''}</nav>
      <h1>${esc(p.title)}</h1>
      <p class="lede post-lede">${esc(p.description)}</p>
      <p class="byline">By <a href="/about/">the Mivvi team</a> · <time datetime="${p.published}">${postDate(p.published)}</time>${p.updated ? ` · Updated <time datetime="${p.updated}">${postDate(p.updated)}</time>` : ''} · ${p.minutes} min read</p>
      <p class="post-tags"><span class="visually-hidden">Tags: </span>${p.tags.map(tagLink).join('')}</p>
    </div>
  </div>
  ${stepBar(p)}
  <div class="reel-body">
    <div class="wrap post-layout">
      ${p.forParents.length ? `<section class="parents" id="for-your-parents" aria-labelledby="fp-title">
        <h2 id="fp-title">${esc(p.boxTitle)}</h2>
        <ol>${p.forParents.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      </section>` : ''}
      <article class="post-body${p.headings.length >= 2 ? ' guided' : ''}">${guidedBody(p)}</article>
      <section class="post-end" aria-labelledby="end-title">
        <div class="post-end-who" aria-hidden="true">${topicChar(p.topic)()}</div>
        <div class="post-end-words">
          <h2 id="end-title">That's it.</h2>
          ${p.forParents.length ? `<p>Know someone who needs this? Send it to them.</p>
          <div class="share-row">
            <button class="btn btn-ink" type="button" data-share-rules data-title="${esc(p.title)}">Send to your family</button>
            <button class="text-btn" type="button" data-copy-rules>Copy the link</button>
          </div>
          <p class="share-status" aria-live="polite"></p>` : '<p>Thanks for reading.</p>'}
        </div>
      </section>
      ${signupBox()}
      ${p.faq.length ? `<section class="qa flat" aria-labelledby="qa-title">
        <h2 id="qa-title">Quick answers</h2>
        ${p.faq.map((f, n) => `<div class="qa-item" id="q${n + 1}"><h3>${esc(f.q)}</h3><p class="qa-answer">${esc(f.a)}</p></div>`).join('')}
      </section>` : ''}
      ${reelsHere.length ? `<section class="flat" aria-labelledby="rr-title"><h2 id="rr-title">Watch the reels</h2><ul class="cards">${reelsHere.map(linkCard).join('')}</ul></section>` : ''}
      <p class="disclosure">Written by the Mivvi team with AI help.${p.sources.length ? ' Every fact is checked against the sources below.' : ''}</p>
      ${p.sources.length ? `<section class="sources flat" aria-labelledby="src-title"><h2 id="src-title">Sources</h2><ul>${p.sources.map(x => `<li>${sourceItem(x)}</li>`).join('')}</ul></section>` : ''}
      ${p.updated ? `<p class="updated">Last updated <time datetime="${p.updated}">${postDate(p.updated)}</time>${p.updateNote ? `: ${esc(p.updateNote)}` : '.'}</p>` : ''}
    </div>
  </div>
  ${more.length ? `<section class="related" aria-labelledby="more-title">
    <div class="wrap">
      <div class="section-head"><h2 id="more-title">${hub ? `More in ${esc(hub.title)}` : 'Keep reading'}</h2></div>
      <ul class="cards">${more.map(postCard).join('')}</ul>
    </div>
  </section>` : ''}
</main>` + footer();
}

function hubPage(h) {
  const jsonld = [breadcrumbs([['Mivvi', '/'], ['Blog', '/blog/'], [h.title, hubUrl(h)]]), {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: h.title, description: h.description, url: `${SITE}${hubUrl(h)}`,
    isPartOf: { '@id': `${SITE}/#website` },
    mainEntity: { '@type': 'ItemList', itemListElement: h.posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}${postUrl(p)}`, name: p.title })) },
  }];
  const aiReels = newest.filter(r => r.topic === 'AI');
  return head({ title: `${h.title} | Mivvi`, description: h.description, path: hubUrl(h), jsonld, markdown: `/blog/${h.key}.md` }) + siteHeader() + `
<main id="main">
  <div class="reel-hero">
    <div class="wrap topic-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog/">Blog</a></nav>
      <h1>${esc(h.title)}</h1>
      <p class="lede">${esc(h.description)}</p>
    </div>
  </div>
  <div class="reel-body">
    <div class="wrap">
      <div class="post-body hub-intro">${h.html}</div>
      <ul class="cards">${h.posts.map(postCard).join('')}</ul>
    </div>
  </div>
  ${h.key === 'ai-safety' && aiReels.length ? `<section class="related" aria-labelledby="hr-title">
    <div class="wrap"><div class="section-head"><h2 id="hr-title">Reels about AI</h2></div><ul class="cards">${aiReels.map(linkCard).join('')}</ul></div>
  </section>` : ''}
</main>` + footer();
}

function blogIndex() {
  const desc = 'Short, sourced answers to everyday questions: your phone, your kitchen, your body and the odd things around you. Filter by tag or search.';
  const jsonld = [breadcrumbs([['Mivvi', '/'], ['Blog', '/blog/']]), {
    '@context': 'https://schema.org', '@type': 'Blog', name: 'The Mivvi blog', description: desc, url: `${SITE}/blog/`, publisher: { '@id': `${SITE}/#org` },
    blogPost: posts.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE}${postUrl(p)}`, datePublished: p.published, keywords: p.tags.map(t => TAGS[t].label).join(', ') })),
  }];
  const used = Object.keys(TAGS).filter(t => posts.some(p => p.tags.includes(t)));
  const chip = (t, label, n, on = false) => `<button class="chip-btn" type="button" data-tag="${t}" aria-pressed="${on}">${esc(label)} <span class="chip-n">${n}</span></button>`;
  return head({ title: 'Blog | Mivvi', description: desc, path: '/blog/', jsonld }) + siteHeader() + `
<main id="main">
  <div class="reel-hero blog-hero">
    <div class="wrap blog-head">
      <div class="topic-head">
        <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / Blog</nav>
        <h1>The Mivvi blog</h1>
        <p class="lede">Short, sourced answers to the everyday questions you never got around to asking. Your phone, your kitchen, your body and the odd things around you.</p>
      </div>
      <div class="blog-cast" aria-hidden="true"><div class="blog-cast-a">${cast.phone()}</div><div class="blog-cast-b">${cast.rice()}</div></div>
    </div>
  </div>
  <section class="blog-list" aria-labelledby="all-title">
    <div class="wrap">
      <h2 id="all-title" class="visually-hidden">All posts</h2>
      <div class="blog-tools" data-blog-filter hidden>
        <label class="blog-search"><span class="visually-hidden">Search posts</span><input type="search" placeholder="Search posts, like “onions” or “battery”" autocomplete="off" data-blog-q></label>
        <div class="topics blog-tags" role="group" aria-label="Filter by tag">
          ${chip('', 'All', posts.length, true)}
          ${used.map(t => chip(t, TAGS[t].label, posts.filter(p => p.tags.includes(t)).length)).join('\n          ')}
        </div>
        <p class="blog-status" aria-live="polite" data-blog-status></p>
      </div>
      <ul class="cards" data-blog-list>${posts.map(postCard).join('')}</ul>
      <p class="blog-empty" data-blog-empty hidden>No posts match that yet. <button class="text-btn" type="button" data-blog-reset>Show all posts</button></p>
    </div>
  </section>
</main>` + footer();
}

const postMd = (p, h = '#') => [
  `${h} ${p.title}`, '', `> ${p.description}`, '',
  `- By: the Mivvi team`, `- Published: ${p.published}`, `- Tags: ${p.tags.map(t => TAGS[t].label).join(', ')}`, ...(p.updated ? [`- Updated: ${p.updated}${p.updateNote ? ` (${p.updateNote})` : ''}`] : []),
  `- Page: ${abs(postUrl(p))}`, '',
  ...(p.forParents.length ? [`${h}# ${p.boxTitle}`, '', ...p.forParents.map((x, i) => `${i + 1}. ${x}`), ''] : []),
  postBodyText(p, h), '',
  ...(p.faq.length ? [`${h}# Quick answers`, '', ...p.faq.flatMap(f => [`${h}## ${f.q}`, '', f.a, ''])] : []),
  ...(p.sources.length ? [`${h}# Sources`, '', ...p.sources.map(x => `- ${x.url ? `[${x.name}](${x.url})` : x.name}`), ''] : []),
  'Written by the Mivvi team with AI help. Every fact is checked against the sources listed.', '',
].join('\n').replace(/\n{3,}/g, '\n\n');
// The post body as plain Markdown, with headings shifted to sit under the title.
const postBodyText = (p, h) => {
  // Same line rules as the renderer: markers are matched after trimming, so stray spaces don't matter.
  const lines = p.body.trim().split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    const d = lines[i].trim().match(/^:::diagram\s+[a-z0-9-]+$/);
    if (d) {
      // A drawing becomes its caption, so plain-text readers get what it shows.
      const inner = [];
      while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i].trim());
      const caption = inner.filter(Boolean).join(' ');
      if (caption) out.push(`> **Diagram:** ${caption}`);
      continue;
    }
    const m = lines[i].trim().match(/^:::(tip|warning|stat)\s*(.*)$/);
    if (m) {
      // Callouts and number panels become quotes, so plain-text readers never see raw markers.
      const inner = [];
      while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i].replace(/\s+$/, ''));
      const label = m[1] === 'stat' ? m[2].trim() : { tip: 'Quick tip', warning: 'Watch out' }[m[1]];
      out.push(...inner.join('\n').trim().split('\n').map((l, n) => `> ${n ? '' : m[1] === 'stat' ? `**${label}** ` : `**${label}:** `}${l}`));
      continue;
    }
    if (lines[i].trim() !== ':::prompt') { out.push(lines[i]); continue; }
    const inner = [];
    while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i].replace(/\s+$/, ''));
    out.push('```text', ...inner, '```');
  }
  const body = out.join('\n');
  return h === '#' ? body : body.replace(/^(#+) /gm, (_, x) => `${x}${h.slice(1)} `);
};

// ---------- 404 ----------
const notFound = () => head({ title: 'Lost | Mivvi', description: 'This page wandered off.', path: '/404' })
  .replace('index, follow,', 'noindex,') + siteHeader() + `
<main id="main" class="lost sunburst">
  <div class="wrap">
    ${cast.rice()}
    <h1>This page wandered off.</h1>
    <p class="lede">Like a phone lying flat, we lost track of which way is up.</p>
    <a class="btn btn-ink" href="/">Back to the start</a>
  </div>
</main>` + footer();

// ---------- Feeds ----------
const lastmod = (r) => r.published ? `<lastmod>${r.published.slice(0, 10)}</lastmod>` : '';
const newestDate = newest.find(r => r.published)?.published;
const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${SITE}/</loc>${newestDate ? `<lastmod>${newestDate.slice(0, 10)}</lastmod>` : ''}</url>
  <url><loc>${SITE}/answers/</loc>${newestDate ? `<lastmod>${newestDate.slice(0, 10)}</lastmod>` : ''}</url>
  <url><loc>${SITE}/about/</loc></url>
${usedTopics.map(t => `  <url><loc>${SITE}${topicUrl(t)}</loc>${(d => d ? `<lastmod>${d.slice(0, 10)}</lastmod>` : '')(newest.find(r => r.topic === t && r.published)?.published)}</url>`).join('\n')}
${newest.map(r => `  <url><loc>${SITE}${url(r)}</loc>${lastmod(r)}</url>`).join('\n')}
${posts.length ? `  <url><loc>${SITE}/blog/</loc><lastmod>${posts.map(p => p.updated || p.published).sort().at(-1)}</lastmod></url>
${hubs.filter(h => h.posts.length).map(h => `  <url><loc>${SITE}${hubUrl(h)}</loc><lastmod>${h.posts.map(p => p.updated || p.published).sort().at(-1)}</lastmod></url>`).join('\n')}
${posts.map(p => `  <url><loc>${SITE}${postUrl(p)}</loc><lastmod>${p.updated || p.published}</lastmod>${p.diagrams.map(d => `<image:image><image:loc>${SITE}/blog/diagrams/${d}.png</image:loc></image:image>`).join('')}</url>`).join('\n')}` : ''}
</urlset>
`;

// RSS: lets people (and later, a newsletter tool) follow new reels automatically.
const rss = () => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Mivvi</title>
  <link>${SITE}/</link>
  <description>Everyday things, explained simply. A surprising fact in under a minute.</description>
  <language>en</language>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
${[...newest.map(r => ({ title: r.title, link: url(r), description: r.description, category: r.topic, date: r.published })),
   ...posts.map(p => ({ title: p.title, link: postUrl(p), description: p.description, category: 'Guide', date: `${p.published}T00:00:00Z` }))]
  .sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 30).map(i => `  <item>
    <title>${esc(i.title)}</title>
    <link>${SITE}${i.link}</link>
    <guid isPermaLink="true">${SITE}${i.link}</guid>
    <description>${esc(i.description)}</description>
    <category>${esc(i.category)}</category>${i.date ? `\n    <pubDate>${new Date(i.date).toUTCString()}</pubDate>` : ''}
  </item>`).join('\n')}
</channel>
</rss>
`;

// ---------- Write ----------
rmSync(out, { recursive: true, force: true });
const write = (p, s) => { mkdirSync(dirname(join(out, p)), { recursive: true }); writeFileSync(join(out, p), s); };

write('index.html', home());
for (const r of reels) write(`reels/${r.slug}/index.html`, reelPage(r));
for (const t of usedTopics) write(`topics/${TOPICS[t].slug}/index.html`, topicPage(t));
write('404.html', notFound());
for (const r of reels) write(`reels/${r.slug}.md`, reelMd(r));
write('answers/index.html', answersPage());
write('about/index.html', aboutPage());
write('about.md', aboutMd());
write('llms.txt', llmsTxt());
write('llms-full.txt', llmsFull());
write('search.json', searchIndex());
write(`${INDEXNOW_KEY}.txt`, INDEXNOW_KEY);
write('robots.txt', robots());
if (posts.length) {
  write('blog/index.html', blogIndex());
  for (const h of hubs.filter(h => h.posts.length)) { write(`blog/${h.key}/index.html`, hubPage(h)); write(`blog/${h.key}.md`, `# ${h.title}\n\n> ${h.description}\n\n${h.html.replace(/<[^>]+>/g, '')}\n\n${h.posts.map(p => `- [${p.title}](${abs(`/blog/${p.slug}.md`)}): ${p.description}`).join('\n')}\n`); }
  for (const p of posts) {
    write(`blog/${p.slug}/index.html`, postPage(p));
    write(`blog/${p.slug}.md`, postMd(p));
    if (p.og) copyFileSync(join(contentDir, 'blog/og', `${p.slug}.png`), join(out, p.og));
    for (const d of p.diagrams) { mkdirSync(join(out, 'blog/diagrams'), { recursive: true }); copyFileSync(join(contentDir, 'blog/diagrams/png', `${d}.png`), join(out, 'blog/diagrams', `${d}.png`)); }
  }
}
write('sitemap.xml', sitemap());
write('feed.xml', rss());
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFC400"/><text x="27" y="46" text-anchor="middle" font-family="Inter, Arial Black, sans-serif" font-weight="900" font-size="44" fill="#1E1716">m</text><circle cx="51" cy="44" r="6" fill="#FF4D4D"/></svg>`);
for (const f of ['styles.css', 'app.js', 'google8c20b52fca8d79f9.html']) copyFileSync(join(root, 'src', f), join(out, f));
for (const [from, to] of [[join(root, 'src', 'fonts'), 'fonts'], [join(root, 'data', 'thumbs'), 'thumbs']]) {
  if (!existsSync(from)) continue;
  mkdirSync(join(out, to), { recursive: true });
  for (const f of readdirSync(from)) copyFileSync(join(from, f), join(out, to, f));
}
if (existsSync(join(root, 'src/og.png'))) copyFileSync(join(root, 'src/og.png'), join(out, 'og.png'));

const auto = reels.filter(r => !r.num).length;
console.log(`Built ${reels.length} reel pages (${auto} straight from YouTube), ${usedTopics.length} topic pages, answers, about, home, 404, sitemap, feed, llms.txt and Markdown copies for ${SITE}${posts.length ? `. ${posts.length} blog post${posts.length === 1 ? '' : 's'}` : ''}`);
