// A small Markdown renderer for blog posts. No dependencies.
// Supports: ## and ### headings, paragraphs, **bold**, *italic*, [links](url),
// - bulleted and 1. numbered lists, > quotes, :::tip / :::warning callouts, :::prompt copy boxes
// and :::diagram <name> drawings (the lines inside are the caption).
// Raw HTML is always escaped. Only http(s), mailto, / and # links are allowed.

const escapeHtml = (s) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const unescapeHtml = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);

const slugify = (text) => unescapeHtml(text).toLowerCase()
  .replace(/['’]/g, '').replace(/&/g, ' ')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';

const SAFE_HREF = /^(https?:\/\/|mailto:|\/|#)/i;

// Works on already-escaped text.
function inline(s) {
  return s
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => {
      const raw = unescapeHtml(href);
      if (!SAFE_HREF.test(raw)) return text;
      const external = /^https?:\/\//i.test(raw);
      return `<a href="${href}"${external ? ' rel="noopener"' : ''}>${text}</a>`;
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

export function renderMarkdown(src) {
  const headings = [];
  const used = new Map();
  let promptCount = 0;
  const uniqueId = (text) => {
    const base = slugify(text);
    const n = (used.get(base) || 0) + 1;
    used.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };

  function blocks(text, nested = false) {
    const lines = text.replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let para = [];
    const flush = () => { if (para.length) { out.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      let m;
      if (!line) { flush(); continue; }
      if (line === ':::prompt') {
        flush();
        const inner = [];
        while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i].replace(/\s+$/, ''));
        const id = `prompt-${++promptCount}`;
        out.push(`<figure class="prompt"><figcaption>Paste this into ChatGPT</figcaption><pre id="${id}">${inner.join('\n').replace(/^\n+|\n+$/g, '')}</pre><button class="btn btn-ink" type="button" data-copy-prompt="${id}">Copy this prompt</button><span class="prompt-status" aria-live="polite"></span></figure>`);
        continue;
      }
      if ((m = line.match(/^:::(tip|warning)$/))) {
        flush();
        const inner = [];
        while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i]);
        out.push(`<aside class="callout callout-${m[1]}">${blocks(inner.join('\n'), true)}</aside>`);
        continue;
      }
      if ((m = line.match(/^:::diagram\s+([a-z0-9-]+)$/))) {
        // The build swaps the placeholder for the drawing in content/blog/diagrams/<name>.svg.
        flush();
        const inner = [];
        while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i].trim());
        const caption = inner.filter(Boolean).join(' ');
        out.push(`<figure class="diagram"><div class="diagram-art" data-diagram="${m[1]}"></div>${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}</figure>`);
        continue;
      }
      if ((m = line.match(/^:::stat\s+(\S.*)$/))) {
        flush();
        const inner = [];
        while (++i < lines.length && lines[i].trim() !== ':::') inner.push(lines[i]);
        out.push(`<aside class="stat"><p class="stat-num">${inline(m[1].trim())}</p>${blocks(inner.join('\n'), true)}</aside>`);
        continue;
      }
      if ((m = line.match(/^(#{2,3})\s+(.+)$/))) {
        flush();
        // A ## inside a callout or quote is a small heading there, not a section of the post.
        const level = nested ? 3 : m[1].length, html = inline(m[2].trim());
        // Plain words (no Markdown marks or link URLs) for the id and the step bar.
        const text = unescapeHtml(html.replace(/<[^>]*>/g, '')), id = uniqueId(text);
        if (level === 2) headings.push({ id, text });
        out.push(`<h${level} id="${id}">${html}</h${level}>`);
        continue;
      }
      if (/^([-*]|\d+\.)\s+/.test(line)) {
        flush();
        const ordered = /^\d+\./.test(line);
        const items = [];
        for (; i < lines.length; i++) {
          const l = lines[i].trim();
          const im = l.match(ordered ? /^\d+\.\s+(.+)$/ : /^[-*]\s+(.+)$/);
          if (!im) { i--; break; }
          items.push(`<li>${inline(im[1])}</li>`);
        }
        const tag = ordered ? 'ol' : 'ul';
        out.push(`<${tag}>${items.join('')}</${tag}>`);
        continue;
      }
      if (line.startsWith('&gt;')) {
        flush();
        const quote = [];
        for (; i < lines.length && lines[i].trim().startsWith('&gt;'); i++) quote.push(lines[i].trim().replace(/^&gt;\s?/, ''));
        i--;
        out.push(`<blockquote>${blocks(quote.join('\n'), true)}</blockquote>`);
        continue;
      }
      para.push(line);
    }
    flush();
    return out.join('\n');
  }

  const html = blocks(escapeHtml(src));
  return { html, headings };
}
