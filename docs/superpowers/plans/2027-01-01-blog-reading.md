# Blog reading redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Post pages in the "guided steps" style: short version on top, step bar, numbered sections, crew bubbles, stat panels, closing share card.

**Architecture:** Markdown gains a `:::stat` block. `build.mjs` `postPage()` post-processes `p.html`: splits it at `<h2` into sections, wraps callouts in character bubbles, and adds the step bar and closing card. CSS in `src/styles.css`; step-bar highlighting in `src/app.js`.

**Tech Stack:** Node 22 ESM, no dependencies, `node:test`.

**Spec:** `docs/superpowers/specs/2027-01-01-blog-reading-design.md`

## Global Constraints
- No npm dependencies, no new fonts.
- Ink text on yellow; never white or red on yellow.
- Share buttons stay at the end of the post; the top box is a list only.
- `class="parents"` and `id="for-your-parents"` stay on the checklist box.
- Callouts keep `callout callout-tip|warning` classes.

## Review Focus
- Post with no `##` headings (minimal post): no step bar, no empty section wrappers, still builds.
- Post with a callout or stat before the first heading: renders in the intro, not lost.
- Heading text with `&#39;` or `&amp;` in chip labels: escaped once, not twice.
- No JavaScript: chips are working anchor links; page fully readable.
- Print: step bar and closing card hidden; bubbles print as plain boxes.

---

### Task 1: `:::stat` Markdown block
**Files:** Modify `src/markdown.mjs`; Test `tests/markdown.test.mjs`
- [ ] Test `stat block renders a number panel`: `:::stat 70%\nCharge it first.\n:::` → contains `<aside class="stat"><p class="stat-num">70%</p><p>Charge it first.</p></aside>`; `:::stat` with no number is left as text.
- [ ] Run `npm test` → FAIL. Implement beside the tip/warning branch. Run → PASS. Commit.

### Task 2: post page structure
**Files:** Modify `build.mjs` (`postPage`); Test `tests/build.test.mjs`; fixture `tests/fixtures/content/blog/full-post.md` (add a second `##`, a `:::tip`, a `:::warning`)
- [ ] Tests: checklist box comes before the article and has no share buttons; step bar `nav.steps` has one `<a href="#id">` chip per heading; each heading is inside `section.step` with `span.step-num` 1..n; tip bubble contains the topic character (`char-electron` for AI) and warning contains `char-rice`; closing `section.post-end` holds `data-share-rules` after the article; minimal post has no `nav.steps` and no `section.step`. Update the old "checklist after the article" test to the new order (ruling: spec supersedes).
- [ ] Run → FAIL. Implement. Run → PASS. Commit.

### Task 3: styles, script, content
**Files:** Modify `src/styles.css`, `src/app.js`, `content/blog/before-you-sell-your-old-phone.md`, `content/blog/is-cheap-gas-worse.md`; Test `tests/build.test.mjs`
- [ ] Tests: CSS has `.steps`, `.step-num` with `position: sticky`, `.say`, `.stat`, `.post-end`, and print rule hiding `.steps`/`.post-end`; app.js has the `[data-steps]` hook.
- [ ] Run → FAIL. Implement. Run → PASS. Add one `:::stat` to each of the two posts. Check in a browser at 390px and 1280px. Commit.
