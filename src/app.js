// Mivvi site behavior. Everything here is an enhancement: pages work without it.
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Load the YouTube player only when someone taps the poster.
  document.addEventListener('click', (e) => {
    const poster = e.target.closest('[data-yt]');
    if (!poster) return;
    const id = poster.dataset.yt;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
    frame.title = poster.dataset.title || 'Mivvi reel';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    poster.replaceWith(frame);
    frame.focus();
  });

  // "Wait, really?" cards: tap the hook to see the answer.
  document.querySelectorAll('.card').forEach((card) => {
    const front = card.querySelector('.card-front');
    const back = card.querySelector('.card-back');
    const close = card.querySelector('[data-close]');
    if (!front || !back) return;
    front.addEventListener('click', () => {
      card.classList.add('is-open');
      front.setAttribute('aria-expanded', 'true');
      back.removeAttribute('inert');
      back.querySelector('h3').focus();
    });
    close?.addEventListener('click', () => {
      card.classList.remove('is-open');
      front.setAttribute('aria-expanded', 'false');
      back.setAttribute('inert', '');
      front.focus();
    });
  });

  // Topic filter.
  const chips = document.querySelectorAll('[data-topic-filter]');
  const status = document.getElementById('filter-status');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const topic = chip.dataset.topicFilter;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    let shown = 0;
    document.querySelectorAll('.cards [data-topic]').forEach((li) => {
      const match = topic === 'All' || li.dataset.topic === topic;
      li.hidden = !match;
      if (match) shown++;
    });
    if (status) status.textContent = topic === 'All' ? `Showing all ${shown} reels` : `Showing ${shown} ${topic} reel${shown === 1 ? '' : 's'}`;
  }));

  // Surprise me: open a random reel page (never the one you're on).
  document.querySelectorAll('[data-surprise]').forEach((btn) => btn.addEventListener('click', () => {
    const slugs = JSON.parse(document.getElementById('reel-slugs').textContent);
    const here = location.pathname.split('/').filter(Boolean).pop();
    const pool = slugs.filter((s) => s !== here);
    location.href = `/reels/${pool[Math.floor(Math.random() * pool.length)]}/`;
  }));

  // Quiz: wool glove or sausage?
  document.querySelectorAll('.quiz-choice').forEach((btn) => btn.addEventListener('click', () => {
    document.querySelectorAll('.quiz-choice').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const out = document.getElementById('quiz-result');
    const link = ' <a href="/reels/touchscreen-glove-sausage/">See why in 29 seconds</a>.';
    out.innerHTML = btn.dataset.answer === 'sausage'
      ? 'Yes, the sausage! It is salty and wet, just like your finger, so the screen feels it.' + link
      : 'Nope. Wool can\'t carry electricity, so the screen doesn\'t notice it. The sausage works.' + link;
  }));

  // Share on reel pages.
  const shareBtn = document.querySelector('[data-share]');
  const copyBtn = document.querySelector('[data-copy]');
  const shareStatus = document.getElementById('share-status');
  if (shareBtn && navigator.share) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', () => navigator.share({ title: document.title, url: location.href }).catch(() => {}));
  }
  copyBtn?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); shareStatus.textContent = 'Link copied. Now send it.'; }
    catch { shareStatus.textContent = 'Couldn\'t copy. Copy the address from your browser bar instead.'; }
  });

  // Eyes follow the pointer. Skipped for reduced motion and touch-only devices.
  if (reduceMotion || !matchMedia('(pointer: fine)').matches) return;
  const pupils = [...document.querySelectorAll('.pupil')];
  if (!pupils.length) return;
  let frame = 0, px = 0, py = 0;
  const update = () => {
    frame = 0;
    for (const p of pupils) {
      const eye = p.parentNode.querySelector('ellipse');
      const r = eye.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const svg = p.ownerSVGElement;
      const scale = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width;
      const max = parseFloat(p.dataset.max);
      const reach = Math.min(max, (d * scale) / 12);
      p.setAttribute('transform', `translate(${(dx / d) * reach} ${(dy / d) * reach})`);
    }
  };
  addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
})();

// "Ask Mivvi": finds the reel and the quick answer that best match a typed question.
// The index loads only when someone starts typing.
(() => {
  const forms = document.querySelectorAll('[data-ask]');
  if (!forms.length) return;
  const STOP = new Set('a an the is are was were be do does did can could why how what when where who which my your i me you it its to of in on for and or with without if this that so does not dont doesnt wont isnt really work works get got make made use thing things'.split(' '));
  const words = (s) => (s.toLowerCase().normalize('NFKD').match(/[a-z0-9]+/g) || [])
    .filter(w => w.length > 1 && !STOP.has(w))
    .map(w => w.replace(/(ing|ed|es|s)$/, '').slice(0, 5));
  const esc = (s) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let index = null;
  const load = () => index || (index = fetch('/search.json').then(r => r.json()).then(list => list.map(r => ({
    ...r,
    qs: r.q.map(([q, a], i) => ({ q, a, i, w: new Set(words(q)), aw: new Set(words(a)) })),
    tw: new Set(words(`${r.t} ${r.k}`)), dw: new Set(words(r.d)), sw: new Set(words(r.s)),
  }))).catch(() => (index = null, [])));

  const search = (list, text) => {
    const qw = [...new Set(words(text))];
    if (!qw.length) return [];
    const hits = [];
    for (const r of list) {
      const base = qw.reduce((n, w) => n + (r.tw.has(w) ? 3 : 0) + (r.dw.has(w) ? 2 : 0) + (r.sw.has(w) ? 1 : 0), 0);
      let best = null, bestScore = 0;
      for (const f of r.qs) {
        const s = qw.reduce((n, w) => n + (f.w.has(w) ? 4 : 0) + (f.aw.has(w) ? 1.5 : 0), 0);
        if (s > bestScore) { best = f; bestScore = s; }
      }
      const score = base + bestScore;
      if (score >= 3) hits.push({ r, f: best, score });
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.filter(h => h.score >= hits[0].score * 0.45).slice(0, 3);
  };

  const render = (box, hits, text) => {
    if (!text.trim()) { box.innerHTML = ''; return; }
    if (!hits.length) {
      box.innerHTML = `<p class="ask-empty">No reel answers that yet. Ask it in the comments on <a href="https://www.youtube.com/@mivvitv" rel="noopener">YouTube</a> and it might be the next one.</p>`;
      return;
    }
    box.innerHTML = `<p class="visually-hidden">${hits.length} ${hits.length === 1 ? 'answer' : 'answers'} found.</p><ol class="ask-list">${hits.map(({ r, f }) => `<li><a href="${r.u}${f ? `#q${f.i + 1}` : ''}">
      <span class="ask-q">${esc(f ? f.q : r.t)}</span>
      <span class="ask-a">${esc(f ? f.a : r.d)}</span>
      <span class="ask-from">${r.type === 'post' ? 'From the guide' : 'From the reel'}: ${esc(r.t)}</span></a></li>`).join('')}</ol>`;
  };

  forms.forEach((form) => {
    const input = form.querySelector('input');
    const box = document.getElementById(`${form.dataset.ask}-results`);
    let timer;
    const run = async () => render(box, search(await load(), input.value), input.value);
    input.addEventListener('focus', load, { once: true });
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 160); });
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    document.querySelectorAll(`[data-ask-try="${form.dataset.ask}"]`).forEach(b => b.addEventListener('click', () => { input.value = b.textContent; run(); input.focus(); }));
    const q = new URLSearchParams(location.search).get('q');
    if (q && form.dataset.ask === 'page-ask') { input.value = q; run(); }
  });
})();

// Blog: "Send to your family" shares the title, the rules and the link. "Print this" prints only the rules.
(() => {
  const box = document.querySelector('.parents');
  if (!box) return;
  const status = box.querySelector('.share-status');
  const send = box.querySelector('[data-share-rules]');
  const printBtn = box.querySelector('[data-print-rules]');
  const pageUrl = location.origin + location.pathname;
  const rules = [...box.querySelectorAll('li')].map((li, i) => `${i + 1}. ${li.textContent.trim()}`);
  const text = `${send.dataset.title}\n\n${rules.join('\n')}\n\n${pageUrl}`;

  const whatsapp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); status.textContent = 'Opening WhatsApp…'; };
  send.addEventListener('click', async () => {
    if (!navigator.share) return whatsapp();
    try { await navigator.share({ title: send.dataset.title, text }); status.textContent = 'Sent. Thank you for looking out for them.'; }
    catch (e) { if (e.name !== 'AbortError') whatsapp(); }  // AbortError = they closed the share sheet
  });

  box.querySelector('[data-copy-rules]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pageUrl); status.textContent = 'Link copied. Paste it into a message to your family.'; }
    catch { status.textContent = `Copy this link: ${pageUrl}`; }
  });

  printBtn.addEventListener('click', () => {
    document.documentElement.classList.add('print-rules');
    addEventListener('afterprint', () => document.documentElement.classList.remove('print-rules'), { once: true });
    print();
  });
})();

// "Copy this prompt" boxes in blog posts.
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy-prompt]');
  if (!btn) return;
  const pre = document.getElementById(btn.dataset.copyPrompt);
  const status = btn.parentElement.querySelector('.prompt-status');
  try {
    await navigator.clipboard.writeText(pre.textContent);
    status.textContent = 'Copied. Paste it into ChatGPT.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(pre);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    status.textContent = 'Selected. Press copy on your phone.';
  }
});
