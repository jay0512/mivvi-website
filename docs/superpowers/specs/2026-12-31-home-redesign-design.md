# Home page redesign: reels first

Date: 2026-12-31. Status: waiting for Jay's approval.

## Why

Visitors don't know Mivvi and give the page a few seconds. Today the reel grid starts about 2,400px down on a phone and shows text-only flip cards ("Wait, really?") that ask people to read, tap, then read again. Jay wants the reels themselves visible right away, and watching to take one tap.

## Goals

- The first screen on a phone shows the brand line and the top of the reel grid.
- Every published reel appears as a real thumbnail card.
- Tapping a card plays that reel straight away, on the page.
- The blog stays easy to find (header link plus a "From the blog" section).

## Non-goals

- No change to reel pages, blog pages, topic pages or /answers/.
- No new reels or copy about reels that aren't published (reel 13 stays out).
- No npm dependencies, no framework.

## Anti-goals (would count as failure even if it works)

- Invented numbers, views or testimonials.
- Losing the AI disclosure from the home page.
- A page that only works with JavaScript: without JS every card must still lead to its reel.
- Slower first load than today.

## Approaches

- **A. Plays on the page (chosen by Jay).** A full-screen player opens over the page like Shorts, with "Read the story" and "Next reel". One tap to watch, visitor stays on the home page.
- B. Card opens the reel page. Simpler, but a page load plus a second tap before anything plays.

We keep B's strength inside A: each card is a normal link to its reel page, and JavaScript turns the tap into the overlay. Google and no-JS visitors still get the links.

## Layout (top to bottom)

```
[header: mivvi   Reels  Blog  Surprise me]
[compact hero: "Everyday things, explained simply."  one short line, AI-made note]
[reel grid: 2 cols phone / 3 tablet / 4 desktop, 9:16 thumbnails]
  ┌──────┐ ┌──────┐
  │thumb │ │thumb │   hook text over a dark fade at the bottom
  │ 0:42 │ │ 0:38 │   duration badge top corner, play dot
  └──────┘ └──────┘
[From the blog: 3 latest posts + See all posts]
[How we make them: one short row, same three facts, smaller]
[Follow: platform buttons]
[footer]
```

Removed from the home page: the big hero with characters, the featured reel block, the flip cards and topic filter, the glove/sausage quiz.

## Player overlay

- Opens on card tap. Shows the YouTube (nocookie) player filling the screen height, reel title, "Read the story" (link to reel page), "Next reel" (next card in grid order, wraps), and a close button.
- Closes with the close button, Esc, or the phone's back button.
- Focus moves into the overlay and back to the tapped card on close; page behind doesn't scroll.
- Instagram-only reels (08, 09, 10): card uses the character poster; overlay shows the poster with "Watch it on Instagram" and "Read the story".

## Calls I made (Jay can overrule)

- Grid order newest first, all reels, no topic filter (11 reels don't need one; topic pages still exist).
- Hero keeps the current headline; characters hidden on phones to save space.
- First 4 thumbnails load immediately, the rest lazily; hqdefault fallback stays.
- "How we make them" kept but shrunk, because it carries the AI disclosure.

## Left to the builder

Exact spacing, type sizes, overlay animation (short, respects reduced motion), test names.
