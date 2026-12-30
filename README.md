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
Which month were you born in?                                                   <- becomes the "Answer in the comments" box
Sources: Etymonline; Plutarch, Life of Numa; National Geographic                <- becomes the sources list
#history #ancientrome                                                           <- picks the topic
```

- The **YouTube title** becomes the page title and the address (`/reels/why-september-is-lying-to-you/`). The address never changes after that, even if you edit the title.
- The **topic** comes from your hashtags. The rules are in `TOPIC_RULES` in `src/reels.mjs`.
- "Subscribe to Mivvi…" lines and hashtag-only lines are left off the page.

## Make a page rank better (optional, about 1 minute)

Search engines rank pages with real text much higher. The best boost is the transcript:
**drop the reel's `.srt` file into `data/transcripts/`**, named with its YouTube ID (for example `KGs6nAFOBI4.srt`).

For even more, add an entry to `data/extras.json` with `youtubeId` set, plus whichever of `goodToKnow`, `sources`, `hook` or `topic` you want. Anything you leave out comes from YouTube.

## Commands

```bash
npm run update     # pull from YouTube, then build
npm run build      # build only
npm run preview    # open http://localhost:8642
```

## Going live (one-time setup)

1. Import this GitHub repository into Vercel. `vercel.json` already sets the build command and the `dist` output folder, so leave the defaults.
2. Add the mivvi.tv domain in Vercel, under Project, then Settings, then Domains.
3. Add the site to Google Search Console and submit `https://mivvi.tv/sitemap.xml`.

## SEO built in

- Every reel is its own real HTML page, with its text, transcript and sources in the page.
- `VideoObject` data with the upload date, so reels can show up in Google's video results.
- Topic pages (`/topics/phones/`) link related reels together.
- Breadcrumbs, canonical links, Open Graph share cards, a sitemap with dates, and `robots.txt`.
- Fast: no framework, and the YouTube player only loads when someone taps.

## Later: newsletter

`/feed.xml` lists every new reel. Newsletter tools such as Buttondown, Kit or Mailchimp can turn an RSS feed into an automatic email, so a "surprising fact" newsletter can run from this feed without changing the site.

## Still to do

- Confirm the mivvi.tv domain, then check `SITE` in `build.mjs`.
- Add the Facebook Page link (`PLATFORMS` in `build.mjs`).
- Add a contact email, then a "Suggest a topic" form.
- Reel 01's transcript comes from the production script. Check it against the video.

## Notes

- Reels that are only on Instagram so far (06–10) still have pages. When one of them reaches YouTube, the build matches it to its existing page by wording and prints a line asking you to add its `youtubeId` to `extras.json` to make the match permanent.
- `scripts/import-brief.mjs` was a one-time import from `MIVVI-WEBSITE.md`. Don't run it again.
