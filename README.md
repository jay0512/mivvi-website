# Mivvi website

A static site with no framework and no dependencies. **It updates itself from YouTube.** Post a Short, and within about 3 hours it has its own page, a home-page card, a topic, and a place in the sitemap and the RSS feed.

## How it works

| File | What it is | Who edits it |
|---|---|---|
| `data/youtube.json` | Every video on the channel: title, description, date | Automatic (`scripts/sync-youtube.mjs`) |
| `data/extras.json` | Optional extras per reel: transcript, "Good to know", sources, a better hook | You, only if you want |
| `data/transcripts/` | Optional `.srt` caption files, named `<youtubeId>.srt` or `<slug>.srt` | You, drag and drop |

`.github/workflows/update-site.yml` checks YouTube every 3 hours. When something changed, it saves the new video to `data/youtube.json` and pushes, and Vercel redeploys. Every Vercel build also pulls from YouTube first, so any deploy is up to date.

## Write your YouTube description like this

The site reads it, so a good description makes a good page:

```
Why is September the 9th month if its name means seven? Roman legend says ...   <- becomes the page summary
Q: Why is September the ninth month?                                            <- optional: a Quick answer
A: The earliest Roman calendar started in March, so September was month seven.  <- (one line each, add as many as you like)
Which month were you born in?                                                   <- becomes the "Answer in the comments" box
Sources: Etymonline; Plutarch, Life of Numa; National Geographic                <- becomes the sources list
#history #ancientrome                                                           <- picks the topic
```

- The **YouTube title** becomes the page title and the address (`/reels/why-september-is-lying-to-you/`). The address never changes after that, even if you edit the title.
- The **topic** comes from your hashtags. The rules are in `TOPIC_RULES` in `src/reels.mjs`.
- **Q:/A: pairs** are the best thing for Google and AI answers. Write the question the way people would type it, and an answer that makes sense on its own. They show as "Quick answers" and in the Ask box. (Quick answers written in `data/extras.json` take priority.)
- "Subscribe to Mivvi…" lines and hashtag-only lines are left off the page.

## Make a page rank better (optional, about 1 minute)

Search engines rank pages with real text much higher. The best boost is the transcript:
**drop the reel's `.srt` file into `data/transcripts/`**, named with its YouTube ID (for example `KGs6nAFOBI4.srt`).

The biggest boost for Google and AI assistants is **`faq` in `data/extras.json`**: two or three questions written the way people actually type them ("Does Apple Pay work without internet?"), each with a 2–4 sentence answer that makes sense on its own. They appear as "Quick answers" on the reel page, on `/answers/`, in the Ask box, and in the plain-text files for AI tools.

For even more, add an entry to `data/extras.json` with `youtubeId` set, plus whichever of `goodToKnow`, `sources`, `hook` or `topic` you want. Anything you leave out comes from YouTube.

## How often it updates

The GitHub Action "Update site from YouTube" checks once a day at 06:17 UTC (11:47 IST). For a reel to show up sooner, open the repo's Actions tab, choose the job, then "Run workflow", or press Redeploy in Vercel. Both pull from YouTube first.

## Commands

```bash
npm run update     # pull from YouTube, then build
npm run build      # build only
npm run preview    # open http://localhost:8642
```

## Going live

The site is live at https://mivvi-tv.vercel.app. Vercel tells the build its main domain, so when you add a custom domain (Vercel, then Project, then Settings, then Domains, set as primary) every canonical link, sitemap and feed switches to it on the next deploy. Then set a GitHub repository variable `SITE_URL` to the new address, so the IndexNow pings use it too.

### One-time search setup (about 20 minutes, the most valuable thing on this page)

1. **Google Search Console**: add the site and submit `/sitemap.xml`. Feeds Google search and Google's AI answers.
2. **Bing Webmaster Tools**: add the site (you can import it from Search Console) and submit the sitemap. ChatGPT search and Microsoft Copilot draw on Bing's index, so this is the main route into ChatGPT.
3. **Brave Search**: nothing to submit, but it crawls on its own. Claude's web search uses it.
4. Run the GitHub Action "Update site from YouTube" once by hand: it now also pings IndexNow (Bing, Yandex and others) with every page.

## SEO and AI search built in

- Every reel is its own real HTML page, with its text, transcript and sources in the page.
- **Quick answers** on each reel page, written as self-contained question-and-answer pairs. AI assistants quote passages, so each answer names its subject and stands on its own.
- `/answers/`: every question on one page, grouped by topic, plus the Ask box.
- Structured data: `Organization` (one `@id` shared by every page, linked to YouTube, TikTok and Instagram), `WebSite`, `Article` with `citation` for the sources, `VideoObject` with the upload date, `FAQPage`, `BreadcrumbList`, `CollectionPage`, `AboutPage`, `speakable`.
- `/about/`: who makes Mivvi, how facts are checked, and the AI disclosure. Assistants and Google both weigh this kind of trust page.
- For AI tools: `/llms.txt` (site map in Markdown), `/llms-full.txt` (everything in one file), and a Markdown copy of every reel (`/reels/<slug>.md`), linked from each page. These are cheap and some agents read them; on their own they don't move rankings.
- `robots.txt` explicitly welcomes the search and answer crawlers: OAI-SearchBot and ChatGPT-User (ChatGPT), Claude-SearchBot and Claude-User (Claude), PerplexityBot, Google-Extended, Applebot, Bingbot and others.
- IndexNow pings after each new video (`scripts/indexnow.mjs`), so Bing knows within minutes.
- Fast: no framework, the YouTube player loads only on tap, pages prerender on hover (Speculation Rules), and pages cross-fade (View Transitions) in browsers that support them.

### What moves AI answers most (off-site, not code)

AI assistants mostly cite pages that other places already mention. The site can be perfect and still need these:
- Put the reel page link (not only the YouTube link) in every YouTube description, and in the TikTok and Instagram bio.
- Answer real questions on Reddit and Quora with a short explanation and a link to the reel page, where it genuinely helps. Perplexity and ChatGPT cite Reddit heavily.
- Keep the YouTube, TikTok and Instagram names, bios and profile pictures identical, so they are clearly one brand.
- Add new `faq` entries to older reels when you notice people asking something new in the comments.

## Writing a blog post

Posts are Markdown files in `content/blog/`. We write them together in a Claude session; nothing is published until Jay has read it and said yes.

1. Start the draft in `content/blog/drafts/<slug>.md`. The drafts folder is gitignored, so drafts never reach the public repo. The file name becomes the address: `/blog/<slug>/`. Keep it short, with no year in it.
2. Preview with drafts: `BLOG_DRAFTS=1 npm run build && npm run preview`.
3. Make the share image: `node scripts/og-image.mjs <slug>`. It writes `content/blog/og/<slug>.png` using Chrome on this Mac.
4. To publish, move the file from `drafts/` to `content/blog/`, commit it with its image, and push to `main`. Vercel deploys it, and the "Announce blog posts" action tells Bing.

Front matter (the lines between `---` at the top):

```
---
title: How to protect your parents from AI voice scam calls
seoTitle: "Protect your parents from AI voice scams"   # optional, about 60 characters, for Google
description: One or two sentences that answer the question.
published: 2026-12-31
updated: 2027-01-15            # optional
updateNote: Added Canada's reporting link.   # optional, shown as "Last updated"
topic: AI                      # one of the site topics
hub: ai-safety                 # optional, needs content/blog/_hubs/ai-safety.md
relatedReels:                  # optional: reels on the same subject. The post shows them,
  - bank-fraud-score           # and each reel's page links back to the post.
forParents:
  - If a family member calls asking for money, hang up.
faq:
  - q: Can scammers clone a voice from a short clip?
    a: A self-contained 2-4 sentence answer.
sources:
  - Name of the source | https://link-to-it
---
```

Write each `##` heading as a question people would ask, and answer it in the first sentence underneath. `:::tip` and `:::warning` (closed with `:::`) make highlighted boxes. `npm test` checks the build.

## Newsletter (small test version)

The signup box on posts and reel pages sends addresses to a Google Form, which saves them in a Google Sheet. The weekly email goes out by hand from watchmivvi@gmail.com.

- **Connect it:** put the form's public ID (the long part after `/d/e/` in its link) and the email question's field name (`entry.` plus a number) in `data/newsletter.json`. Leave them empty to hide the box everywhere.
- **Sending:** put every subscriber in BCC, never To or CC. Take out anyone who replied "stop" first.
- **Never put the subscriber list in this repo.**
- **When to move on:** at about 50 subscribers, switch to a proper newsletter tool and import the sheet.

## Still to do

- Pick a custom domain (optional). Nothing in the code needs to change.
- Maybe add a "Suggest a topic" form. Until then, topic ideas come in by email (`EMAIL` in `build.mjs`).
- Reel 01's transcript comes from the production script. Check it against the video.

## Notes

- Reels that are only on Instagram so far (06–10) still have pages. When one of them reaches YouTube, the build matches it to its existing page by wording and prints a line asking you to add its `youtubeId` to `extras.json` to make the match permanent.
- `scripts/import-brief.mjs` was a one-time import from `MIVVI-WEBSITE.md`. Don't run it again.
