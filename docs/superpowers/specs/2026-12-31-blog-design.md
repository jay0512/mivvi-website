# Mivvi blog: design

Date: 2026-12-31. Status: ready for Jay's approval.

## Intent and why

Jay wants an occasional blog, separate from the daily reels. Posts go up "whenever I feel like it", and Jay and Claude plan and write each one together in a chat session.

The first subject is **how to use AI safely in everyday life**. The reason is personal: Jay's parents nearly fell for an AI voice-clone scam call. The blog exists to stop real people from being hurt. Search traffic and AI-assistant citations are the means, not the goal.

- **Who reads it.** Mostly adult children who find a post and forward it to their parents. Parents themselves come second.
- **Language.** English now. Hindi maybe later, so the structure must allow a translated version without a rebuild.
- **Bigger goals it serves.** Stronger SEO and AI search ("one more channel for awareness"), a brand people trust for being helpful, and later a daily newsletter.

## Goals

1. A blog section on the existing site, built the same way as the reel pages: static HTML from files in the repo, no new services.
2. A **"Using AI safely" hub page** that introduces the subject and links to every post on it, so the cluster builds authority over time.
3. **First post: AI voice-clone scam calls.** It covers how to recognize one, what to do on the call, and how to protect your parents ahead of time.
4. Each post has a **"For your parents" box**: 4–5 plain rules, built to be forwarded.
5. **Sharing built for WhatsApp.** A "Send to your family" button that shares the post with the rules in the message text, and a share preview image showing the rules in large type, so the message lands even if the link is never opened.
6. **A print version.** A clean one-page printout of the rules to keep by the phone, using `@media print`, not a separate file.
7. **Full search and AI treatment**, matching the reel pages: Article and FAQPage structured data, Quick answers, a Markdown copy, and entries in llms.txt, llms-full.txt, the sitemap, the RSS feed, search.json (the Ask box) and IndexNow.

## Non-goals

- No CMS or editor UI. Posts are written in chat and committed by Claude (Jay chose this over Decap CMS).
- No comments, newsletter signup or accounts. The newsletter comes later.
- No Hindi now. Only leave room for it (see Constraints).
- No blog posts generated automatically from reels. Reels stay on their own automatic path.

## Anti-goals (a failure even if it technically works)

- Scaring people without telling them what to do. Every post ends with steps someone can follow.
- Jargon, or writing at a tech-blog level. A parent with no tech background must understand the "For your parents" box on first read.
- Advice that sounds certain but isn't checked. Every claim needs a named source, as on the reel pages.
- Diary or news posts that don't answer a question people actually search.
- A design that drifts from the reel pages. The blog uses the same brand, components and tone.

## Audience geography (Jay, 2026-12-31)

The blog is for readers everywhere, not only India. Posts lead with India where it matters, because that is where Jay's audience and family are, but they are never written only for India.
- General advice is written to apply in any country.
- Country-specific steps (helplines, where to report, payment methods) lead with India, followed by a short "In other countries" list (at least the US, UK, Canada and Australia), each linked to its official site and checked at writing time.
- Payment examples mix regions: UPI, bank transfers, gift cards, crypto.
- `inLanguage` is `en`, not `en-IN`.

## Constraints

- The existing stack: Node 22, `build.mjs`, no npm dependencies, output to `dist/`, deployed by Vercel on push to `main` in the public repo `jay0512/mivvi-website`.
- Brand rules from `MIVVI-WEBSITE.md`: ink on yellow, never white or red on yellow; Inter; 3px outlines; hard shadows. Respect reduced motion; keep keyboard access; mobile first. Say plainly that Mivvi uses AI for voices and visuals. Never invent statistics, testimonials or quotes. The "Understand AI. Use it wisely." slogan must not appear as site copy.
- Readability for parents: body text at least 18px, short sentences, line length under about 70 characters, and high contrast.
- Hindi later: each post file carries a `lang` field (default `en`). A translated post is a sibling file sharing a `translationOf` key, and pages emit `hreflang` links when a sibling exists. Only that hook is built now.
- Privacy: posts never include Jay's name, family details or contact information unless Jay explicitly asks.

## Approaches considered

- **A. Markdown files in the repo, built by `build.mjs` (chosen).** Jay picked this. It needs no new tools or accounts, fits how the site already builds, and suits writing together in chat. The trade-off: Jay can't publish alone from a phone.
- **B. Decap CMS editor at `/admin`.** It would let Jay post alone, but adds setup and upkeep for occasional use, and Jay plans to write with Claude anyway. It can be added later on top of A, because Decap edits the same Markdown files.
- **Medium or Substack.** Ruled out, because the search traffic and trust would go to their domain instead of Mivvi's.

## Decided

- **Content location:** `content/blog/<slug>.md`, one file per post, with front matter (simple `key: value` lines between `---` markers) and a Markdown body.
- **URLs:** posts at `/blog/<slug>/`. The hub at `/blog/ai-safety/`. The blog index at `/blog/`.
- **Front matter fields:**
  - `title`
  - `description`, one or two sentences, also used for meta tags and the RSS feed
  - `published`, an ISO date; `updated`, optional
  - `topic`: one of the site's topics or a new hub key such as `ai-safety`
  - `lang`, default `en`; `translationOf`, optional
  - `relatedReels`, a list of reel slugs
  - `faq`, a list of `{q, a}` like `extras.json`
  - `forParents`, a list of 4–5 short rules
  - `sources`, a list of names, optionally with URLs
  - `draft`, `true` or `false`
- **Drafts** are built only locally, never into the deployed site.
- **Markdown support:** a small renderer in `src/markdown.mjs`, written in-house with no dependency. It handles headings (h2 and h3), paragraphs, bold, italic, links, bulleted and numbered lists, blockquotes, and a callout syntax for tip and warning boxes. Raw HTML in a post is escaped, not passed through.
- **Post page layout, top to bottom:**
  1. Breadcrumb and title
  2. A one-line answer: the `description` in a lede
  3. Published and updated dates, plus an estimated reading time
  4. The **For your parents** box: yellow, outlined, the rules as a numbered list, with "Send to your family" and "Print this" buttons
  5. The body
  6. Quick answers
  7. Related reels as link cards
  8. Sources
  9. Other posts in the same hub
- **Share behavior:** the Web Share API where available. Otherwise a `https://wa.me/?text=` link whose text is the title, the rules as numbered lines, and the post URL. Copy link stays as a fallback.
- **Share preview image:** a 1200×630 PNG for each post, `dist/blog/<slug>/og.png`, showing the title and the first 3 rules in Mivvi style. It is generated locally by a dev-only script (headless Chromium through Playwright, which is already available on Jay's machine) and committed to `content/blog/og/<slug>.png`. The build copies it and falls back to the site's `og.png` if it's missing. Vercel builds never need a browser.
- **Hub page:** an intro of about 150–250 words on what "using AI safely" means, then every post in the hub as cards, then reels tagged AI, then a CollectionPage with ItemList structured data. Its copy lives in `content/blog/_hubs/ai-safety.md`.
- **Navigation:** add "Blog" to the footer; add a "Using AI safely" link on the home page near the "How we make them" section. The header stays as is, because the mobile header is already full.
- **Structured data per post:**
  - `Article` (BlogPosting) with author and publisher set to the Mivvi Organization `@id`, `datePublished`, `dateModified`, `citation`, `inLanguage` and `about`
  - `FAQPage` from `faq`
  - `BreadcrumbList`
  - `speakable` pointing at the lede and the For-your-parents box
- **Feeds and AI files:** posts are added to the sitemap (with lastmod), `feed.xml`, `llms.txt` (a new "Guides" section), `llms-full.txt`, `search.json` (so the Ask box finds post answers), and `/blog/<slug>.md`.

## First post (content brief)

- **Working title:** "How to protect your parents from AI voice scam calls"
- **Must cover:**
  - What a voice-clone scam is, in two plain sentences: a few seconds of someone's voice from social media or a call is enough to copy it.
  - The usual script: urgency, a family member "in trouble", requests for secrecy, and payment by UPI, gift card, wire transfer or crypto.
  - What to do on the call: hang up, call back on the number you already have, and ask a question only the real person knows.
  - The family code word.
  - What to do if money was already sent.
- **For your parents box (draft):**
  1. If a family member calls asking for money urgently, hang up.
  2. Call them back on the number you already have saved.
  3. Ask for the family code word. A real family member will know it.
  4. Never pay because someone says "don't tell anyone."
  5. Not sure? Call another family member before doing anything.
- **Quick answers:** 3–4 questions as people search them. For example: "Can scammers clone your voice from a short clip?", "What is a family safe word?", "What should I do if I sent money to a scammer?"
- **Sources:** checked at writing time and named on the page, for example government consumer-protection and cybercrime agencies and reputable reporting. No statistic appears without a source.
- **Reels:** link the ChatGPT confidence reel and the bank fraud reel as related.

## SEO practices the blog follows (from research, 2026-12-31)

These come from what several sources agree on, or from what Google states, rather than from single vendor statistics.

- **Answer first.** Section headings (h2) are phrased as the questions people ask. The first sentence under each heading answers it directly, in a form that stands alone, because that's the passage AI Overviews and chatbots extract. AI Overviews use ordinary search eligibility, so no special markup is needed beyond good pages.
- **Real, verifiable authorship.** Google treats invented author profiles as a low-quality signal, so the byline must be real (see Open questions). It links to the About page.
- **First-hand experience** where it's true, never invented (see Open questions on the family story).
- **Sources are linked, not just named.** Prefer primary sources: government cybercrime and consumer-protection pages, banks, and payment networks. External links use `rel="noopener"` and open in the same tab.
- **A visible "Last updated" date with a short "What changed" note** whenever a post is revised. `dateModified` in the structured data matches it. Refreshing an existing post is preferred over writing a near-duplicate.
- **Hub and spokes.** The hub links to every post, and every post links back to the hub and to 1–3 sibling posts. Link text is descriptive, never "click here". Reel pages show a "Read the full guide" link when a post lists that reel in `relatedReels`.
- **Evergreen URLs.** No year or date in the slug, and titles avoid a year unless the content is truly about that year.
- **Original images only.** Mivvi characters or simple diagrams, never stock photos. Every image has meaningful alt text, explicit width and height, and `loading="lazy"` below the fold.
- **A table of contents** of jump links for posts with four or more h2 sections, so readers and search engines see the structure.
- **Title tag at most about 60 characters, meta description at most about 155,** each written by hand in the front matter.

## Builder's calls (from the review)

- **Printing.** Ctrl+P prints the whole post with clean print styles: no header, footer, share buttons or player. The "Print this" button adds a `print-rules` class to `<html>`, prints only the For-your-parents box on one large-type page, then removes the class.
- **Topics and hubs are separate fields.** `topic` must be one of the existing site topics (for example AI) and drives the breadcrumb, the card tag and a "Guides" list on that topic page. `hub` is optional (for example `ai-safety`) and drives hub membership. Posts never appear in the home page's reel cards or filters.
- **Drafts stay out of the public repo.** Drafts live in `content/blog/drafts/`, which is gitignored. Moving a file to `content/blog/` publishes it. The `draft` field is dropped.
- **IndexNow on publish.** A small GitHub Actions workflow runs on pushes to `main` that change `content/blog/**`. It waits for the Vercel deploy, then pings IndexNow with the changed post URLs, the hub and `/blog/`.
- **Who signs off on the facts.** Claude drafts the post and checks every claim against a linked source. Jay reads the draft, and nothing is published until Jay says so in the session.
- **Scope of the plan.** The plan covers both the build and writing the first post with Jay. The build is tested with a fixture post kept out of `dist`.

## Left to the builder

- Exact markup and CSS, as long as they reuse existing components and tokens.
- The Markdown renderer's internals and tests.
- The reading-time formula.
- The exact layout of the share image, which should match the brand.

## Jay's answers (2026-12-31)

- **Byline:** "The Mivvi team" on every post, linked to `/about/`. No real names anywhere on the blog. `Article.author` stays the Mivvi Organization `@id`.
- **AI disclosure:** every post carries the line "Written by the Mivvi team with AI help. Every fact is checked against the sources below." The About page gains a sentence saying blog posts are written the same way. (Claude proposed this and Jay didn't object.)
- **The family story:** it may be told, but only without names: for example "the parents of someone on the Mivvi team got a call…", with no names, places or identifying details. It must stay true to what happened; no invented details.
- **Geography:** see "Audience geography" above.

Status: all questions answered. Waiting for Jay's approval of this document.
