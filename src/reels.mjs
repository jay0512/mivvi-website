// Builds the reel list from two places:
//   data/youtube.json   every video on the channel, kept fresh by scripts/sync-youtube.mjs (automatic)
//   data/extras.json    optional hand-written extras: transcript, "Good to know", sources, a better hook
//   data/transcripts/   optional .srt caption files, named <youtubeId>.srt or <slug>.srt
// A new YouTube Short needs nothing from you. Extras only make a page richer.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';

export const TOPICS = {
  Phones: { slug: 'phones', heading: 'How your phone really works', intro: 'The screen, the battery, the camera, the chip inside. Short answers to the questions you never thought to ask about the thing in your pocket.' },
  Computers: { slug: 'computers', heading: 'How computers really work', intro: 'What the stickers on your laptop mean, how chips are made, and why some of them are secretly better than others.' },
  AI: { slug: 'ai', heading: 'How AI really works', intro: 'What ChatGPT is doing when it answers you, why AI needs so much hardware, and where it gets things wrong. No jargon.' },
  Money: { slug: 'money', heading: 'How money really moves', intro: 'What happens in the half second after you tap your card, and how paying with your phone works even with no signal.' },
  Home: { slug: 'home', heading: 'How things at home really work', intro: 'The microwave, the fridge, the buttons you press every day. Everyday machines with surprising secrets.' },
  Health: { slug: 'health', heading: 'How your body really works', intro: 'Surprising facts about the body you live in, explained simply and checked carefully.' },
  History: { slug: 'history', heading: 'Why things are the way they are', intro: 'Calendars, names and habits that started hundreds or thousands of years ago, and still shape your day.' },
  Everyday: { slug: 'everyday', heading: 'Everyday things, explained', intro: 'Things you use without thinking, and the clever ideas hiding inside them.' },
};

// Hashtags and title words that decide a new video's topic. First match wins, so order matters.
const TOPIC_RULES = [
  ['AI', ['chatgpt', 'ai', 'aiexplained', 'artificialintelligence', 'openai', 'llm', 'gpu', 'nvidia']],
  ['Money', ['applepay', 'googlepay', 'creditcard', 'debitcard', 'fraud', 'fraudprevention', 'bank', 'banking', 'money', 'payment', 'finance', 'crypto']],
  ['Computers', ['cpu', 'intel', 'amd', 'computer', 'pc', 'laptop', 'chip', 'chips', 'semiconductor', 'tsmc']],
  ['Phones', ['iphone', 'android', 'phone', 'smartphone', 'touchscreen', 'phonetips', 'iphonetips', 'samsung']],
  ['Home', ['microwave', 'home', 'kitchen', 'fridge', 'appliance', 'elevator', 'tv']],
  ['Health', ['health', 'body', 'sleep', 'brain', 'fitness']],
  ['History', ['history', 'ancientrome', 'rome', 'calendar', 'ancient']],
];

function topicFor(hashtags, text) {
  const tags = hashtags.map(h => h.toLowerCase());
  const words = text.toLowerCase().split(/[^a-z0-9]+/);
  for (const pool of [tags, words]) {
    for (const [topic, keys] of TOPIC_RULES) if (keys.some(k => pool.includes(k))) return topic;
  }
  return 'Everyday';
}

// Splits a YouTube description into summary, comment question, sources and hashtags.
export function parseDescription(desc = '') {
  const hashtags = [...desc.matchAll(/#(\w+)/g)].map(m => m[1]);
  const lines = desc.split('\n').map(l => l.trim()).filter(Boolean)
    .filter(l => !/^subscribe\b/i.test(l))
    .filter(l => !/^(#\w+\s*)+$/.test(l));
  // Quick answers: a "Q:" line followed by an "A:" line. Pulled out first so they never end up in the summary.
  const faq = [];
  for (let i = 0; i < lines.length; i++) {
    const q = lines[i].match(/^q(?:uestion)?\s*[:.]\s*(.+)$/i);
    const a = q && lines[i + 1]?.match(/^a(?:nswer)?\s*[:.]\s*(.+)$/i);
    if (q && a) { faq.push({ q: q[1].trim(), a: a[1].trim() }); lines.splice(i, 2); i--; }
  }
  // A closing question can come after the Sources line; take it before the sources are read.
  let tailQuestion = null;
  const last = lines[lines.length - 1];
  if (lines.length > 1 && last && /\?$/.test(last) && last.length < 140 && !/^sources?:/i.test(last)
      && lines.some(l => /^sources?:/i.test(l))) tailQuestion = lines.pop();
  let sources = [];
  const si = lines.findIndex(l => /^sources?:/i.test(l));
  if (si >= 0) {
    const block = lines.splice(si).map((l, i) => (i === 0 ? l.replace(/^sources?:\s*/i, '') : l).replace(/^[-•*]\s*/, ''));
    sources = block.join('; ').split(/\s*;\s*/).map(s => s.replace(/\.$/, '')).filter(Boolean);
  }
  let question = tailQuestion;
  // The comment question is a short last line ending in "?" (not the opening line).
  if (question) { /* already found after the sources */ }
  else if (lines.length > 1 && /\?$/.test(lines[lines.length - 1]) && lines[lines.length - 1].length < 140) question = lines.pop();
  else if (lines.length === 1) {
    // Everything on one line: peel off a trailing question sentence.
    const m = lines[0].match(/^(.*[.!])\s+([^.!?]{8,140}\?)$/);
    if (m) { lines[0] = m[1]; question = m[2]; }
  }
  return { summary: lines.join(' '), question, sources, hashtags, faq };
}

// Reads an .srt caption file into transcript lines.
export function parseSrt(srt) {
  return srt.replace(/\r/g, '').trim().split(/\n\n+/).map(block => {
    const rows = block.split('\n');
    const ti = rows.findIndex(r => r.includes('-->'));
    if (ti < 0) return null;
    const [h, m, s] = rows[ti].split('-->')[0].trim().split(/[:,]/).map(Number);
    const total = h * 3600 + m * 60 + s;
    const text = rows.slice(ti + 1).join(' ').replace(/<[^>]+>/g, '').trim();
    return text ? { t: `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`, text } : null;
  }).filter(Boolean);
}

const STOP = new Set('the and that this with your you for are but its has have from into what when they them their than just like does about which only'.split(' '));
const words = (s = '') => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3 && !STOP.has(w)));
function similarity(a, b) {
  const A = words(a), B = words(b);
  let shared = 0; for (const w of A) if (B.has(w)) shared++;
  return { shared, score: shared / Math.max(1, Math.min(A.size, B.size)) };
}

export function loadReels(root, log = console.log) {
  const read = (p, fallback) => existsSync(join(root, p)) ? JSON.parse(readFileSync(join(root, p), 'utf8')) : fallback;
  const { featured, reels: extras } = read('data/extras.json', { featured: null, reels: [] });
  const { videos } = read('data/youtube.json', { videos: [] });

  const tdir = join(root, 'data/transcripts');
  const transcripts = new Map(existsSync(tdir)
    ? readdirSync(tdir).filter(f => f.endsWith('.srt')).map(f => [basename(f, '.srt'), readFileSync(join(tdir, f), 'utf8')])
    : []);

  // Attach extras to their video. Extras without a YouTube link are matched by wording,
  // so a reel that was Instagram-only doesn't appear twice once it reaches YouTube.
  const extraFor = new Map();
  const unmatched = [];
  for (const e of extras) (e.youtubeId ? extraFor.set(e.youtubeId, e) : unmatched.push(e));
  for (const e of unmatched) {
    let best = null;
    for (const v of videos) {
      if (extraFor.has(v.id)) continue;
      const s = similarity(`${e.title} ${e.hook} ${e.description}`, `${v.title} ${v.description}`);
      if (s.shared >= 4 && s.score >= 0.35 && (!best || s.score > best.s.score)) best = { v, s };
    }
    if (best) { extraFor.set(best.v.id, e); e._matched = true; log(`Matched reel ${e.num} to YouTube video "${best.v.title}". Add "youtubeId": "${best.v.id}" to extras.json to make it permanent.`); }
  }

  const reels = videos.map(v => {
    const e = extraFor.get(v.id) || {};
    const d = parseDescription(v.description);
    return {
      youtubeId: v.id, published: v.published, num: e.num || null,
      slug: e.slug || v.slug,
      title: e.title || v.title,
      hook: e.hook || v.title,
      description: e.description || d.summary,
      topic: e.topic || topicFor(d.hashtags, `${v.title} ${v.description}`),
      seconds: e.seconds || null,
      question: d.question,
      script: e.script || null, transcriptNote: e.transcriptNote || null,
      goodToKnow: e.goodToKnow || null,
      faq: e.faq?.length ? e.faq : d.faq,
      sources: e.sources?.length ? e.sources : d.sources,
    };
  });
  // Extras that aren't on YouTube yet (posted on Instagram first).
  for (const e of extras) {
    if (e._matched || (e.youtubeId && videos.some(v => v.id === e.youtubeId))) continue;
    reels.push({ ...e, faq: e.faq || [], published: e.published || null, question: null });
  }
  for (const r of reels) {
    const srt = transcripts.get(r.youtubeId) || transcripts.get(r.slug);
    if (srt && !r.script) r.script = parseSrt(srt);
    if (!TOPICS[r.topic]) r.topic = 'Everyday';
  }
  // Oldest first: numbered reels by number, then newer videos by publish date.
  reels.sort((a, b) => (a.num && b.num) ? +a.num - +b.num : a.num ? -1 : b.num ? 1 : a.published.localeCompare(b.published));
  return { reels, featured };
}
