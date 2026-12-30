// Builds the Mivvi site into dist/. No dependencies.
//   node scripts/sync-youtube.mjs   pull new videos from YouTube (runs automatically when deployed)
//   node build.mjs                  write every page
import { writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cast } from './src/characters.mjs';
import { loadReels, TOPICS } from './src/reels.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, 'dist');
const { reels, featured: featuredSlug } = loadReels(root);

// ---------- Site settings ----------
const SITE = 'https://mivvi.tv'; // TODO: confirm the domain is registered and where it's hosted.
const PLATFORMS = [
  { name: 'YouTube', url: 'https://www.youtube.com/@mivvitv', icon: 'youtube' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@mivvitv', icon: 'tiktok' },
  { name: 'Instagram', url: 'https://www.instagram.com/mivvi.tv', icon: 'instagram' },
  // TODO: add Facebook once the Page link is confirmed: { name: 'Facebook', url: '...', icon: 'facebook' },
];
const INSTAGRAM = PLATFORMS.find(p => p.name === 'Instagram').url;
const COLORS = ['c-teal', 'c-pink', 'c-yellow', 'c-cream'];

// ---------- Helpers ----------
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clip = (s, n = 155) => s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…';
const chrono = reels;                       // oldest first
const newest = [...reels].reverse();        // newest first
const latest = newest.find(r => r.youtubeId) || newest[0];
const featured = reels.find(r => r.slug === featuredSlug) || latest;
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

function head({ title, description, path, type = 'website', image = '/og.png', jsonld = [], extraMeta = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(clip(description))}">
<meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" type="application/rss+xml" title="Mivvi" href="${SITE}/feed.xml">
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..900&display=swap">
<link rel="stylesheet" href="/styles.css">
${jsonld.map(j => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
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
    <nav aria-label="Mivvi elsewhere">${PLATFORMS.map(p => `<a href="${p.url}" rel="me noopener">${p.name}</a>`).join('')}</nav>
  </div>
</footer>
${slugData}
<script src="/app.js" defer></script>
</body>
</html>
`;

const siteHeader = () => `
<header class="site-header">
  <div class="wrap">
    ${logo('a', ' href="/" aria-label="Mivvi home"')}
    <nav aria-label="Main">
      <a class="btn" href="/#reels"><span class="btn-text">All </span>reels</a>
      <button class="btn btn-ink" type="button" data-surprise>Surprise me</button>
    </nav>
  </div>
</header>`;

const breadcrumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});

// A 9:16 player. On YouTube: tap loads the embed. Not yet: send people to Instagram.
function player(r) {
  const inner = `<span class="mini">mivvi</span><span class="hook">${esc(r.hook)}</span>`;
  if (r.youtubeId) {
    return `<div class="player">
      <button class="poster ${posterColor(r)}" type="button" data-yt="${r.youtubeId}" data-title="${esc(r.title)}" aria-label="Play the reel: ${esc(r.title)}">
        ${inner}<span class="play-row"><span class="play-dot" aria-hidden="true"></span>Play${r.seconds ? `, ${r.seconds} seconds` : ''}</span>
      </button>
    </div>`;
  }
  return `<div class="player">
    <div class="poster poster-off ${posterColor(r)}">
      ${inner}<span class="play-row"><span>This one is on Instagram for now. <a href="${INSTAGRAM}" rel="noopener">Watch it there</a>.</span></span>
    </div>
  </div>`;
}

const platformButtons = () => PLATFORMS.map(p => `<a class="btn" href="${p.url}" rel="me noopener">${ICONS[p.icon]}${p.name}</a>`).join('');

// ---------- Cards ----------
function flipCard(r) {
  return `<li data-topic="${esc(r.topic)}">
    <article class="card ${colorOf(r)}">
      <button class="card-front" type="button" aria-expanded="false" aria-controls="ans-${r.slug}">
        <span class="card-meta"><span class="tag">${esc(r.topic)}</span><span>${metaLine(r)}</span></span>
        <span class="hook">${esc(r.hook)}</span>
        <span class="reveal">Wait, really?</span>
      </button>
      <div class="card-back" id="ans-${r.slug}" inert>
        <h3 tabindex="-1">${esc(r.title)}</h3>
        <p>${esc(r.description)}</p>
        <div class="row">
          <a class="btn btn-ink" href="${url(r)}">Watch and read</a>
          <button class="text-btn" type="button" data-close>Back</button>
        </div>
      </div>
    </article>
  </li>`;
}

const linkCard = (x) => `<li><article class="card ${colorOf(x)}"><a class="mini-card" href="${url(x)}">
  <span class="card-meta"><span class="tag">${esc(x.topic)}</span><span>${metaLine(x)}</span></span>
  <span class="hook">${esc(x.hook)}</span><span class="visually-hidden">${esc(x.title)}</span>
</a></article></li>`;

// ---------- Home ----------
function home() {
  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Mivvi', url: SITE,
    logo: `${SITE}/og.png`, slogan: 'Everyday things, explained simply.', sameAs: PLATFORMS.map(p => p.url),
  }, { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mivvi', url: SITE, publisher: { '@id': `${SITE}/#org` } }];

  return head({
    title: 'Mivvi | Everyday things, explained simply',
    description: 'Short animated videos about how everyday things really work, from phone screens to bank cards. Under a minute each, no tech knowledge needed.',
    path: '/', jsonld,
  }) + `
<main id="main">
  <section class="hero sunburst" aria-labelledby="hero-title">
    <div class="wrap hero-inner">
      <div class="crew crew-left">${cast.chip()}${cast.electron()}</div>
      <div class="hero-copy">
        ${logo('p', ' aria-label="mivvi"')}
        <h1 id="hero-title">Everyday things, explained simply.</h1>
        <p class="lede">Your phone, your bank card, even your calendar has a secret. Get one in under a minute.</p>
        <div class="hero-actions">
          <a class="btn btn-ink" href="${url(latest)}">Watch the latest</a>
          <button class="btn" type="button" data-surprise>Surprise me</button>
        </div>
      </div>
      <div class="crew crew-right">${cast.phone()}${cast.rice()}</div>
    </div>
  </section>

  <section class="featured" aria-labelledby="featured-title">
    <div class="wrap">
      ${player(featured)}
      <div class="featured-copy">
        <span class="tag">${featured.slug === featuredSlug ? 'Most watched so far' : 'Newest reel'}</span>
        <h2 id="featured-title">${esc(featured.hook)}</h2>
        <p>${esc(featured.description)}</p>
        <a class="btn btn-ink" href="${url(featured)}">Read the whole story</a>
      </div>
    </div>
  </section>

  <section id="reels" aria-labelledby="reels-title">
    <div class="wrap">
      <div class="section-head">
        <h2 id="reels-title">Wait, really?</h2>
        <p>Each one sounds wrong at first. Tap a card to see why it's true.</p>
      </div>
      <div class="topics" role="group" aria-label="Filter by topic">
        ${['All', ...usedTopics].map(t => `<button class="chip-btn" type="button" data-topic-filter="${t}" aria-pressed="${t === 'All'}">${t}</button>`).join('')}
      </div>
      <p class="visually-hidden" id="filter-status" aria-live="polite"></p>
      <ul class="cards">${newest.map(flipCard).join('')}</ul>
    </div>
  </section>

  <section class="quiz" aria-labelledby="quiz-title">
    <div class="wrap">
      <div class="section-head">
        <h2 id="quiz-title">Which one works on a phone screen?</h2>
        <p>Pick one. No peeking.</p>
      </div>
      <div class="quiz-choices">
        <button class="quiz-choice" type="button" aria-pressed="false" data-answer="glove"><span aria-hidden="true">🧤</span>Wool glove</button>
        <button class="quiz-choice" type="button" aria-pressed="false" data-answer="sausage"><span aria-hidden="true">🌭</span>Sausage</button>
        <p class="quiz-result" id="quiz-result" aria-live="polite"></p>
      </div>
    </div>
  </section>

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
      inLanguage: 'en',
      publisher: { '@type': 'Organization', name: 'Mivvi', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}/og.png` } },
    });
  }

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
    extraMeta: r.youtubeId ? `<meta property="og:video" content="https://www.youtube.com/embed/${r.youtubeId}">` : '',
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
</main>` + footer();
}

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
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc>${newestDate ? `<lastmod>${newestDate.slice(0, 10)}</lastmod>` : ''}</url>
${usedTopics.map(t => `  <url><loc>${SITE}${topicUrl(t)}</loc></url>`).join('\n')}
${newest.map(r => `  <url><loc>${SITE}${url(r)}</loc>${lastmod(r)}</url>`).join('\n')}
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
${newest.slice(0, 30).map(r => `  <item>
    <title>${esc(r.title)}</title>
    <link>${SITE}${url(r)}</link>
    <guid isPermaLink="true">${SITE}${url(r)}</guid>
    <description>${esc(r.description)}</description>
    <category>${esc(r.topic)}</category>${r.published ? `\n    <pubDate>${new Date(r.published).toUTCString()}</pubDate>` : ''}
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
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('sitemap.xml', sitemap());
write('feed.xml', rss());
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#FFC400"/><text x="27" y="46" text-anchor="middle" font-family="Inter, Arial Black, sans-serif" font-weight="900" font-size="44" fill="#1E1716">m</text><circle cx="51" cy="44" r="6" fill="#FF4D4D"/></svg>`);
for (const f of ['styles.css', 'app.js']) copyFileSync(join(root, 'src', f), join(out, f));
if (existsSync(join(root, 'src/og.png'))) copyFileSync(join(root, 'src/og.png'), join(out, 'og.png'));

const auto = reels.filter(r => !r.num).length;
console.log(`Built ${reels.length} reel pages (${auto} straight from YouTube), ${usedTopics.length} topic pages, home, 404, sitemap and feed.`);
