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

  // Home grid: a tap plays the reel full screen. Without <dialog> support the tile is just a link.
  const watch = document.getElementById('watch');
  if (watch && typeof watch.showModal === 'function') {
    const stage = watch.querySelector('.watch-stage');
    const title = document.getElementById('watch-title');
    const story = watch.querySelector('[data-watch-story]');
    const igHref = document.querySelector('a[href*="instagram.com"]')?.href;
    const tiles = () => [...document.querySelectorAll('[data-tile]')];
    // current: the reel showing. opener: the tile you tapped (focus goes back there).
    // undoing: our own history.back() is still on its way, so its popstate isn't the user pressing Back.
    let current = null, opener = null, pushed = false, undoing = false;

    const open = (tile) => {
      current = tile;
      // Open first: YouTube sizes its player when the frame loads, so the frame must already have its real size.
      if (!watch.open) {
        watch.showModal();
        if (!undoing && !pushed) {
          history.pushState({ watch: tile.getAttribute('href') }, '');
          pushed = true; // so the phone's back button closes the player instead of leaving
        }
      }
      stage.replaceChildren();
      if (tile.dataset.video) {
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${tile.dataset.video}?autoplay=1&playsinline=1&rel=0`;
        frame.title = tile.dataset.title || 'Mivvi reel';
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        stage.append(frame);
      } else {
        const ch = tile.querySelector('.tile-char');
        if (ch) stage.append(ch.cloneNode(true));
        const p = document.createElement('p');
        p.textContent = 'This one is on Instagram for now.';
        stage.append(p);
        if (igHref) {
          const a = document.createElement('a');
          a.className = 'btn'; a.href = igHref; a.rel = 'noopener'; a.textContent = 'Find it on Instagram';
          stage.append(a);
        }
      }
      title.textContent = tile.dataset.title || '';
      story.href = tile.getAttribute('href');
    };

    // However it closes (X, Esc, backdrop, back button), clean up here.
    watch.addEventListener('close', () => {
      stage.replaceChildren(); // removing the iframe stops the video
      opener?.focus({ preventScroll: true });
      if (pushed) { pushed = false; undoing = true; history.back(); }
    });
    addEventListener('popstate', () => {
      if (undoing) {
        undoing = false;
        // A reel was opened while our back() was pending: give it its own history entry again.
        if (watch.open) { history.pushState({ watch: current.getAttribute('href') }, ''); pushed = true; }
        return;
      }
      if (watch.open) { pushed = false; watch.close(); }
    });

    document.addEventListener('click', (e) => {
      const tile = e.target.closest('[data-tile]');
      if (!tile || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      opener = tile;
      open(tile);
    });
    // Reloaded with the player open: the browser kept its history entry, so show that reel again.
    // Otherwise the first Back press would land on the same page and seem to do nothing.
    if (history.state?.watch) {
      const was = tiles().find((t) => t.getAttribute('href') === history.state.watch);
      if (was) { pushed = true; opener = was; open(was); } else history.replaceState(null, '');
    }
    watch.querySelector('[data-watch-next]').addEventListener('click', () => {
      const all = tiles();
      open(all[(all.indexOf(current) + 1) % all.length]);
    });
    watch.querySelector('[data-watch-close]').addEventListener('click', () => watch.close());
    // Leaving from inside the player: swap the player's history entry for the new page, so Back goes straight home.
    watch.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      pushed = false;
      location.replace(link.href);
    });
  }

  // Surprise me: open a random reel page (never the one you're on).
  document.querySelectorAll('[data-surprise]').forEach((btn) => btn.addEventListener('click', () => {
    const slugs = JSON.parse(document.getElementById('reel-slugs').textContent);
    const here = location.pathname.split('/').filter(Boolean).pop();
    const pool = slugs.filter((s) => s !== here);
    location.href = `/reels/${pool[Math.floor(Math.random() * pool.length)]}/`;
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
      <span class="ask-from">${r.type === 'post' ? 'From the blog' : 'From the reel'}: ${esc(r.t)}</span></a></li>`).join('')}</ol>`;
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

// Blog: "Send to your family" shares the title, the rules and the link.
(() => {
  const box = document.querySelector('.parents'), end = document.querySelector('.post-end');
  if (!box || !end) return;
  const status = end.querySelector('.share-status');
  const send = end.querySelector('[data-share-rules]');
  const pageUrl = location.origin + location.pathname;
  const rules = [...box.querySelectorAll('li')].map((li, i) => `${i + 1}. ${li.textContent.trim()}`);
  const text = `${send.dataset.title}\n\n${rules.join('\n')}\n\n${pageUrl}`;

  const whatsapp = () => { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); status.textContent = 'Opening WhatsApp…'; };
  send.addEventListener('click', async () => {
    if (!navigator.share) return whatsapp();
    try { await navigator.share({ title: send.dataset.title, text }); status.textContent = 'Sent. Thank you for looking out for them.'; }
    catch (e) { if (e.name !== 'AbortError') whatsapp(); }  // AbortError = they closed the share sheet
  });

  end.querySelector('[data-copy-rules]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pageUrl); status.textContent = 'Link copied. Paste it into a message to your family.'; }
    catch { status.textContent = `Copy this link: ${pageUrl}`; }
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

// Blog step bar: highlight the section you're reading and fill the progress line.
(() => {
  const bar = document.querySelector('[data-steps]');
  if (!bar) return;
  const chips = [...bar.querySelectorAll('a')];
  const heads = chips.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const fill = bar.querySelector('.steps-bar span');
  const body = document.querySelector('.post-body');
  const row = bar.querySelector('.steps-row');
  // Slide the chip row only; never move the page itself.
  const show = (a) => {
    const l = a.offsetLeft - row.offsetLeft, r = l + a.offsetWidth;
    if (l < row.scrollLeft) row.scrollLeft = l - 16;
    else if (r > row.scrollLeft + row.clientWidth) row.scrollLeft = r - row.clientWidth + 16;
  };
  let ticking = false, last = -2;
  const update = () => {
    ticking = false;
    const line = bar.getBoundingClientRect().bottom + 40;
    let now = -1;
    heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top <= line) now = i; });
    if (now !== last) {
      chips.forEach((a, i) => { a.classList.toggle('is-now', i === now); a.classList.toggle('is-done', i < now); });
      if (now >= 0) { chips[now].setAttribute('aria-current', 'true'); show(chips[now]); }
      else row.scrollLeft = 0;
      chips.forEach((a, i) => { if (i !== now) a.removeAttribute('aria-current'); });
      last = now;
    }
    const r = body.getBoundingClientRect();
    fill.style.width = `${Math.min(100, Math.max(0, (line - r.top) / r.height * 100))}%`;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();

// Blog page: filter the posts by tag and by a search word. The tag lives in the address
// (/blog/#phones) so a filtered list can be shared. Without JavaScript, every post shows.
(() => {
  const tools = document.querySelector('[data-blog-filter]');
  if (!tools) return;
  const list = document.querySelector('[data-blog-list]');
  const items = [...list.children];
  const chips = [...tools.querySelectorAll('[data-tag]')];
  const input = tools.querySelector('[data-blog-q]');
  const status = tools.querySelector('[data-blog-status]');
  const empty = document.querySelector('[data-blog-empty]');
  const valid = new Set(chips.map(c => c.dataset.tag));
  const labelOf = (t) => chips.find(c => c.dataset.tag === t).firstChild.textContent.trim();
  let tag = '';
  tools.hidden = false;

  const apply = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const li of items) {
      const ok = (!tag || li.dataset.tags.split(' ').includes(tag)) && words.every(w => li.dataset.text.includes(w));
      li.hidden = !ok;
      if (ok) shown++;
    }
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.tag === tag)));
    const n = `${shown} post${shown === 1 ? '' : 's'}`;
    status.textContent = tag || words.length ? `Showing ${n}${tag ? ` tagged ${labelOf(tag)}` : ''}${words.length ? ` matching “${input.value.trim()}”` : ''}.` : '';
    empty.hidden = shown > 0;
  };
  const setTag = (t) => {
    tag = valid.has(t) ? t : '';
    history.replaceState(history.state, '', tag ? `#${tag}` : location.pathname + location.search);
    apply();
  };
  const row = tools.querySelector('.blog-tags');
  // On phones the buttons are one sideways row: bring the chosen one into view, without scrolling the page.
  const showChip = () => { const c = chips.find(x => x.dataset.tag === tag); if (c && row.scrollWidth > row.clientWidth) row.scrollLeft = c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; };
  const fromHash = () => { const t = decodeURIComponent(location.hash.slice(1)); tag = valid.has(t) ? t : ''; apply(); showChip(); };

  chips.forEach(c => c.addEventListener('click', () => setTag(c.dataset.tag === tag ? '' : c.dataset.tag)));
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
  document.querySelector('[data-blog-reset]').addEventListener('click', () => { input.value = ''; setTag(''); input.focus(); });
  addEventListener('hashchange', fromHash);
  fromHash();
})();

// Newsletter signup: send to the Google Form without leaving the page. Without JavaScript the form still posts normally.
document.querySelectorAll('[data-signup]').forEach((form) => {
  const status = form.parentElement.querySelector('.signup-status');
  const btn = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    try {
      // Google doesn't let us read its reply, so this only catches connection problems.
      await fetch(form.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(form)) });
      form.hidden = true;
      status.textContent = 'Thanks for signing up! Emails come from watchmivvi@gmail.com.';
    } catch {
      btn.disabled = false;
      status.textContent = "That didn't go through. Check your connection and try again.";
    }
  });
});
