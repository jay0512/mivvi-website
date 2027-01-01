# Blog post reading redesign ("guided steps")

**Why:** Jay finds 5-minute posts tiring and monotonous: one long column of text with nothing to break it up. Jay picked style A ("Guided steps") from a prototype of the real old-phone post (artifact "Mivvi blog post, two styles").

**Goal:** every post page reads as a walk-through with rhythm, in Mivvi's own look (ink lines, pop shadows, crew characters), without slowing the start of the article.

## Approaches considered
- **A. Guided steps** (picked): short version on top, numbered sections with a sticky step bar, crew speech bubbles for tips and warnings, optional big-number panel.
- B. Color chapters: full-width color band per section. Skimmable but busy, and every post looks like a poster.
- C. Calm magazine: serif body, drop cap, pull quotes. Quiet, but loses Mivvi's personality.

## Design
1. **Short version on top.** The `forParents` list (titled by `boxTitle`) moves directly under the header as a compact yellow box. List only, no buttons. It keeps `class="parents"` and `id="for-your-parents"` (speakable JSON-LD and existing links use them).
2. **Step bar.** A sticky row of numbered chips, one per `##` heading, with a thin progress line. It highlights the section in view. Chips are plain links to the heading ids, so they work without JavaScript; the script adds highlighting and progress.
3. **Numbered sections.** Each `##` section gets a colored number circle (teal, pink, yellow in turn) that stays beside the section while scrolling. On question-style posts the numbers mean "part N".
4. **Crew bubbles.** `:::tip` is spoken by the post's topic character (Phones: phone, Computers: chip, AI: electron, Money: phone, others: rice). `:::warning` is always the worried rice. Bubbles keep `callout callout-tip` / `callout-warning` classes, so print styles still work.
5. **Big number panel.** New Markdown block `:::stat 70%` … `:::`: ink panel with the number in yellow and one sentence. Optional, at most a few per post. Add one to the phone post (70%) and the gas post (19 times), using numbers already in those posts.
6. **List cards.** Bullet lists inside post bodies show as small cards with the section's color on the left edge.
7. **Closing card.** After the article: a teal "That's it" card with the topic character, "Send this to someone who needs it", and the existing share buttons (Send to your family / Copy the link). Share stays at the end, as Jay asked earlier ("the blog should start faster… share… at the end").

## Stays the same
FAQ, related reels, sources, AI-help note, JSON-LD, Markdown copies, the blog list page, print output, reduced motion, keyboard use.

## Anti-goals
- The article start must not move much further down: the short version is a list only, the step bar is one row.
- No new dependencies, no new fonts.
- Never white or red text on yellow; ink on yellow only.

## Left to the builder
Exact spacing and sizes; mobile breakpoints; what the step bar does on posts with one heading (hide it under 2 headings).
