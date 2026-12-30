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
