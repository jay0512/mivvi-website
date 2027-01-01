# Home Page Redesign (Reels First) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the long home page with a compact intro, a thumbnail grid of every reel that plays in a full-screen overlay on tap, then the blog, a short "How we make them" row and follow links.

**Architecture:** `build.mjs` renders the home page as static HTML. Each tile is a real `<a href="/reels/<slug>/">`, so it works without JavaScript. `src/app.js` intercepts tile clicks and opens one native `<dialog id="watch">` that is rendered once on the home page. `src/styles.css` holds all the styling.

**Tech Stack:** Node 22 ESM, no npm dependencies, `node:test` (`npm test`), Playwright MCP for the visual and behaviour checks.

**Spec:** `docs/superpowers/specs/2026-12-31-home-redesign-design.md`

## Global Constraints

- There are no npm dependencies and no framework.
- There are no invented numbers, views or testimonials.
- The AI disclosure stays on the home page (the "How we make them" row).
- Without JS, every tile still links to its reel page.
- Text on yellow is ink, never white or red.
- Don't use "Understand AI. Use it wisely." as copy.
- Reel 13 stays out (it isn't in the data, so nothing to do).
- Commits use `git -c user.name=jay0512 -c user.email=26021273+jay0512@users.noreply.github.com commit`, with the two trailer lines (`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01KaatcRGUMfQaiffMpZTme2`).

## Review Focus

- Reels with no YouTube id (i5-failed-i9, tsmc-iphone-chip, which-way-is-up): the tile shows the character, and the overlay offers Instagram plus "Read the story". Expect no broken image and no empty iframe.
- The existing reel-page poster handler in `app.js` matches `[data-yt]`. Tiles must not carry `data-yt`, or a tap would replace the tile with an iframe. The tile attribute is `data-video`.
- Back button on phones: opening pushes a history entry, and Back closes the overlay instead of leaving the site. Closing with X or Esc must not leave an extra history entry that makes the next Back do nothing.
- Closing must stop playback. Remove the iframe; don't just hide it.
- The thumbnail fallback: when `oardefault.jpg` fails, use `hqdefault.jpg` (the `onerror` swap, as in the player).

---

### Task 1: Home markup (intro, tiles, dialog, section order)

**Files:**
- Modify: `build.mjs` (`flipCard` at 191, `home()` at 238–336)
- Test: `tests/build.test.mjs`

**Interfaces:**
- Produces `reelTile(r, i)` in `build.mjs`. It returns:
  ```html
  <li><a class="tile {posterColor(r)}" href="/reels/<slug>/" data-tile data-slug data-title data-hook [data-video="<youtubeId>"]>
    <img class="tile-img" src=".../oardefault.jpg" ...> or <span class="tile-char">{charFor(r)}</span>
    <span class="tile-time">{seconds}s</span> (only if seconds)
    <span class="tile-hook">{hook}</span>
  </a></li>
  ```
  - For `i < 4`, the img has `loading="eager" fetchpriority` left default. Otherwise it has `loading="lazy"`.
  - It always has `decoding="async" width="720" height="1280" alt=""`, plus the `onerror` hqdefault swap from `player()`.
  - The accessible name comes from the link text (the hook) plus a visually hidden `Play: {title}`.
- Produces `watchDialog()`:
  ```html
  <dialog class="watch" id="watch" aria-labelledby="watch-title">
    <div class="watch-stage"></div>
    <div class="watch-bar">
      <h2 id="watch-title"></h2>
      <a class="btn btn-ink" data-watch-story href="#">Read the story</a>
      <button class="btn" type="button" data-watch-next>Next reel</button>
      <button class="watch-close" type="button" data-watch-close aria-label="Close">×</button>
    </div>
  </dialog>
  ```
  - It's placed at the end of `<main>`, and only on the home page.

- [ ] **Step 1: Write the failing tests.**
  - Replace the old `guides come before the reel grid` assertion in `home shows the latest guides…`: now `id="reels"` comes before `latest-guides`.
  - Add these tests:
  ```js
  test('home lists every reel as a thumbnail tile linking to its page', () => {
    const h = site.read('index.html');
    const grid = h.match(/<section id="reels"[\s\S]*?<\/section>/)[0];
    const tiles = grid.match(/<a class="tile[^>]*>/g) || [];
    const count = JSON.parse(h.match(/<script type="application\/json" id="reel-slugs">(.*?)<\/script>/s)[1]).length;
    assert.equal(tiles.length, count);
    assert.ok(grid.includes('href="/reels/bank-fraud-score/"'));
    assert.ok(grid.includes('data-video="TTMgc-_iq3Q"') && grid.includes('i.ytimg.com/vi/TTMgc-_iq3Q/oardefault.jpg'));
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
    for (const gone of ['card-front', 'class="quiz', 'class="featured', 'data-topic-filter', 'Wait, really?', 'crew-left'])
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
  ```
- [ ] **Step 2: Run the tests and watch them fail.**
  - Run: `npm test 2>&1 | tail -30`
  - Expected: the 4 new or changed tests FAIL (no tile, no dialog, old sections present, wrong order). The rest PASS.
- [ ] **Step 3: Implement.**
  - Delete `flipCard`, and add `reelTile` and `watchDialog`.
  - In `home()`:
    - Set the hero to `class="hero hero-compact"`, with the logo, h1 "Everyday things, explained simply.", lede "Short animated reels about the stuff you use every day. Tap one to watch." and no crew divs and no hero-actions.
    - Remove the featured section and the quiz.
    - The reels section becomes `<section id="reels" aria-labelledby="reels-title">` with h2 "Watch a reel" (class `visually-hidden`) and `<ul class="tiles">${newest.map(reelTile).join('')}</ul>`.
    - Then latest-guides, then making (markup unchanged), then follow, then `watchDialog()` inside `main`.
  - Remove `featured`/`featuredSlug` only if nothing else uses them (grep first).
- [ ] **Step 4: Run the tests and watch them pass.**
  - Run: `npm test 2>&1 | tail -8`
  - Expected: all tests pass (57), fail 0.
- [ ] **Step 5: Commit** with the message "Home: reel thumbnail grid first, compact intro, watch dialog markup".

### Task 2: Styles for compact intro, tiles, dialog; remove dead CSS

**Files:**
- Modify: `src/styles.css`

**Interfaces:** consumes the classes from Task 1: `.hero-compact`, `.tiles`, `.tile`, `.tile-img`, `.tile-char`, `.tile-time`, `.tile-hook`, `.watch`, `.watch-stage`, `.watch-bar`, `.watch-close`.

- [ ] **Step 1: Write the failing test.**
  ```js
  test('stylesheet styles the tiles and dialog and drops flip-card and quiz rules', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    for (const s of ['.tiles', '.tile-hook', '.tile-time', '.watch::backdrop', '.hero-compact']) assert.ok(css.includes(s), s);
    for (const s of ['.card-front', '.card-back', '.quiz', '.featured']) assert.ok(!css.includes(s), `no ${s}`);
  });
  ```
- [ ] **Step 2: Run the test.** `npm test 2>&1 | tail -8`. Expected: FAIL on `.tiles`.
- [ ] **Step 3: Implement.**
  - **Compact intro:** `.hero-compact` is a yellow sunburst with small padding (about 28px top and bottom on a phone). The logo is about 3.5rem on a phone and 5rem on a desktop, and the h1 is about 1.6–2.4rem.
  - **Tile grid:** `.tiles` is `repeat(2,1fr)`, with gap 12px on a phone; `repeat(3,…)` from 640px; `repeat(4,…)` from 1000px.
  - **Tile:**
    - `.tile`: `aspect-ratio: 9/16`, the site border/radius, `position: relative`, `overflow: hidden`, ink background.
    - `.tile-img`: absolute, covering the tile.
    - `.tile-char`: centred, with the svg at most 70% wide.
    - `.tile-hook`: absolute at the bottom, white text on a `linear-gradient(transparent, rgb(0 0 0 / .8))` fade, weight 800, about 1rem on a phone and 1.15rem on a desktop, clamped to 4 lines.
    - `.tile-time`: a cream pill in the top right.
    - `:focus-visible` outline and a small hover lift. Under reduced motion, no lift.
  - **Dialog:**
    - `.watch`: full viewport, ink background, no border, padding 0, a flex column.
    - `.watch::backdrop`: ink.
    - `.watch-stage`: `flex: 1`, centres a 9:16 iframe sized `height: min(100%, …)`.
    - `.watch-bar`: cream, a wrapping flex row.
    - `.watch-close`: 44px round.
  - **Remove** the flip-card rules (`.card-front`, `.card-back`, `.card.is-open …`, `.reveal`), `.quiz*` and `.featured*`. Also remove the `.crew` rules if no page still renders crew (grep `crew` in build.mjs first).
  - Don't remove `.card`, `.cards`, `.topics` or `.chip-btn`; other pages use them.
- [ ] **Step 4: Run the tests.** `npm test 2>&1 | tail -8`. Expected: all pass, fail 0.
- [ ] **Step 5: Commit** with the message "Styles for reel tiles and watch dialog; drop flip-card and quiz CSS".

### Task 3: Overlay behaviour in app.js; remove dead JS

**Files:**
- Modify: `src/app.js`

No JS test harness exists, and adding one would be a dependency. **Ruling:** Tasks 1 and 3 pin the markup the script relies on in tests, and the behaviour is verified in Playwright (Step 4) against the Expected lines below.

- [ ] **Step 1: Write the failing test.** It pins the script's hooks and the removal of the old handlers.
  ```js
  test('script opens the watch dialog from tiles and no longer has flip-card or quiz code', () => {
    const js = readFileSync('src/app.js', 'utf8');
    assert.ok(js.includes('[data-tile]') && js.includes('showModal') && js.includes('popstate'));
    assert.ok(!js.includes('card-front') && !js.includes('quiz-choice') && !js.includes('data-topic-filter'));
  });
  ```
  - Run `npm test 2>&1 | tail -8`. Expected: FAIL.
- [ ] **Step 2: Implement.**
  - Delete the flip-card, topic-filter and quiz blocks.
  - Add the watch block, which runs only if `#watch` exists and `HTMLDialogElement` is supported (otherwise links navigate normally).
    - **Click on `[data-tile]`:** ignore it when a modifier key is held or it isn't the primary button. Otherwise `preventDefault` and call `open(tile)`.
    - **`open(tile)`:**
      - Fill `.watch-stage`. With `tile.dataset.video`, use an iframe `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&playsinline=1&rel=0` with the same `allow` as the poster handler. Without it, use a clone of the tile's `.tile-char` plus `<a class="btn" href="<INSTAGRAM url from footer>">Watch it on Instagram</a>`; read the href from the existing footer Instagram link with `a[href*="instagram.com"]`.
      - Set `#watch-title` to `data-title` and `[data-watch-story]` href to the tile href.
      - Remember the tile.
      - If the dialog isn't already open: `showModal()` and `history.pushState({watch: 1}, '')`.
    - **Next:** open the next `[data-tile]` in DOM order, wrapping. Keep a single history entry; don't push again when already open.
    - **Close (X, Esc via the `cancel` event, a backdrop click):** if `history.state?.watch` is set, call `history.back()`, and let popstate do the teardown. Otherwise tear down directly.
    - **`popstate`:** if the dialog is open, tear down.
    - **Teardown:** empty `.watch-stage` (which stops the video), `dialog.close()`, and focus the remembered tile.
- [ ] **Step 3: Run the tests.** `npm test 2>&1 | tail -8`. Expected: all pass.
- [ ] **Step 4: Check the behaviour in a browser.**
  - Run `node build.mjs`. The preview server is already on :8642 serving `dist`.
  - With Playwright at 390x844, check:
    - Tap the first tile: the dialog is open, the iframe src contains the first tile's `data-video`, and the URL didn't change path.
    - "Next reel": the iframe id changes to the second tile's.
    - Back (`history.back()`): the dialog is closed, no iframe remains, and the page is still `/`.
    - Open again, then press Escape: closed; then one `history.back()` leaves `/` (no stale entry).
    - Tap the i5-failed-i9 tile: no iframe; the stage has an svg and an Instagram link.
    - With JS disabled: a tile click navigates to `/reels/<slug>/`.
  - Screenshots at 390 and 1280 width: the first screen on the phone shows the intro and at least the top row of tiles.
  - Console: no errors other than the local Vercel insights 404.
- [ ] **Step 5: Commit** with the message "Play reels in a full-screen dialog from the home grid". Then push to main, and check live that `/` has `data-tile` and the versioned CSS contains `.tiles`.
