---
title: How does Shazam recognize a song in seconds, even in a noisy bar?
seoTitle: "How does Shazam work? Song recognition explained"
description: Shazam doesn't listen to a song the way you do. It turns a few seconds of sound into a pattern of the loudest peaks, then matches pairs of peaks against a huge database.
published: 2027-01-02
topic: Phones
tags:
  - phones
  - tech
boxTitle: Three quick ways to name that song
forParents:
  - "On iPhone, add Recognize Music to Control Center once. After that, one tap names the song."
  - "Ask Siri \"What is this song?\" You don't need the Shazam app for this."
  - "To turn on Auto Shazam, long-press the Shazam button in the Shazam app. Tap the button again to stop it."
  - "If you have no signal, tap the Shazam button anyway. The app names the song once you're back online."
  - "If a song is stuck in your head, hum it to the Google app."
faq:
  - q: How does Shazam work?
    a: Shazam turns a few seconds of sound into a fingerprint. It keeps only the loudest points in time and pitch, which its inventor called a constellation map, and links them in pairs. Each pair becomes a short code that is looked up in a database of fingerprints made the same way from millions of songs. If many codes line up at the same point in one song, that's the match.
  - q: Why does Shazam work in a noisy room?
    a: Shazam only needs a small share of its fingerprint to survive the noise. Its 2003 paper says a heavily corrupted 15-second sample could be matched with only about 1 to 2% of the codes surviving. Background noise adds extra dots, but the song's loudest peaks usually still stand out and line up.
  - q: Why can't Shazam recognize live songs or humming?
    a: Shazam is built to find a specific recording that's already in its database. Its 2003 paper says the method "is not expected to generalize to live recordings." Humming has no instruments and often a different key or tempo, so Google built a separate system, Hum to Search, that matches the melody itself.
sources:
  - Avery Li-Chun Wang, An Industrial-Strength Audio Search Algorithm (ISMIR 2003) | https://www.ee.columbia.edu/~dpwe/papers/Wang03-shazam.pdf
  - Apple Newsroom, Apple acquires Shazam, offering more ways to discover and enjoy music (2018) | https://www.apple.com/newsroom/2018/09/apple-acquires-shazam-offering-more-ways-to-discover-and-enjoy-music/
  - Apple Newsroom, Shazam hits 100 billion song recognitions (2024) | https://www.apple.com/newsroom/2024/11/shazam-hits-100-billion-song-recognitions/
  - Apple Support, Use your Apple device to identify what song is playing | https://support.apple.com/en-us/118570
  - Apple Support, Identify a song using Shazam on iPhone, iPad, or Android | https://support.apple.com/guide/shazam/dev9748744b6/web
  - Apple Support, Use the Shazam app or Shazam Music Recognition when you're offline | https://support.apple.com/guide/shazam/devad6c028a7/web
  - Google, Song stuck in your head? Just hum to search (2020) | https://blog.google/products/search/hum-to-search/
  - Google Research, The machine learning behind Hum to Search (2020) | https://research.google/blog/the-machine-learning-behind-hum-to-search/
  - Google Research, Google's next generation music recognition (2018) | https://research.google/blog/googles-next-generation-music-recognition/
  - Google, Identify songs playing near you with Now Playing (Pixel Phone Help) | https://support.google.com/pixelphone/answer/7535326?hl=en
  - The Markup, Your smart TV knows what you're watching (2023) | https://themarkup.org/privacy/2023/12/12/your-smart-tv-knows-what-youre-watching
---
Shazam doesn't listen to a song the way you do. It ignores the tune, the words and the singer's voice. It reduces a few seconds of sound to a scatter of dots, the loudest points in time and pitch, and looks for the song where those dots line up.

That's why a noisy bar barely bothers it. The chatter adds extra dots, but the song's dots are still there. Here's how it works, and the quickest ways to use it on your phone.

## How does Shazam actually recognize a song?

It makes a fingerprint of the sound and looks it up. The method was described in 2003 by Avery Li-Chun Wang of Shazam in a paper called [An Industrial-Strength Audio Search Algorithm](https://www.ee.columbia.edu/~dpwe/papers/Wang03-shazam.pdf).

:::diagram shazam-fingerprint
Shazam keeps only the loudest points and looks for the one recording where they line up.
:::

First, the sound becomes a spectrogram: a chart with time along the bottom and pitch up the side, where louder sounds show up brighter. Shazam keeps only the peaks, the points louder than everything around them. The paper explains that the loudest peaks "are most likely to survive" noise and a phone's poor microphone. Everything else is thrown away, even how loud each peak was.

What's left is a sparse set of dots. Wang called these "constellation maps", because the plots "often resemble a star field."

He describes the matching like this. Print the song's dots on a long strip and the recording's dots on a small piece of clear plastic. Slide the plastic along the strip, and "at some point a significant number of points will coincide" where the two line up.

## How can it search millions of songs so fast?

It matches pairs of dots, not single dots. A single dot doesn't say much on its own, so, according to the paper, Shazam takes each dot as an "anchor" and pairs it with a handful of dots just after it. Each pair becomes a short code: the two pitches, plus the time gap between them.

Those codes are far more specific than single dots. The paper estimates the pairing makes searching about 10,000 times faster, in return for about 10 times more storage.

Every song in the database is fingerprinted the same way ahead of time. When you tap the button, Shazam looks up each of your codes and checks whether many of them land in the same song, at the same spacing. If they do, that's the match.

In 2003, the paper reported a database of over 1.8 million tracks, with a search taking about 5 to 500 milliseconds on a PC for a test database of about 20,000 tracks. Shazam's system may have changed since then, and we couldn't find a current technical description from Apple. But the idea is the same one the company described.

## Why doesn't background noise confuse it?

Because it only needs a small part of the fingerprint to get through. Noise adds extra dots, but it doesn't move the song's dots. And it takes only some of the song's dots lining up to be sure.

The paper says Shazam can identify music "in the presence of voices, traffic noise, dropout, and even other music." From "a heavily corrupted 15 second sample," it says, a reliable match can come from "only about 1-2%" of the codes surviving.

Wang's team tested this with noise "recorded in a noisy pub." With 15-second clips, Shazam still got half the songs right when the pub noise was louder than the music. Longer clips did better than shorter ones, so if it fails at first, let it listen a little longer.

:::stat 100 billion
songs identified with Shazam since it launched in 2002, [Apple said in November 2024](https://www.apple.com/newsroom/2024/11/shazam-hits-100-billion-song-recognitions/), about 12 for every person on Earth.
:::

## Why does Shazam fail on live versions and humming?

It's built to find one exact recording, not a song in general. The paper says the method "is not expected to generalize to live recordings." The timing and sound of a live performance don't match the studio track closely enough.

It's also very picky about versions. According to the paper, when an artist has several recordings of the same song, Shazam can pick the right one "even if they are virtually indistinguishable by the human ear."

Humming is a different problem, and Google built a separate tool for it. [Google's Hum to Search](https://blog.google/products/search/hum-to-search/) turns your tune into "a number-based sequence representing the song's melody" and strips out "accompanying instruments and the voice's timbre and tone." [Google's researchers note](https://research.google/blog/the-machine-learning-behind-hum-to-search/) that when people hum, "often the pitch, key, tempo or rhythm may vary slightly or even significantly," so the system has to match the melody, not the exact sound.

To try it, open the Google app, tap the mic, say "what's this song?" or tap **Search a song**, then hum, whistle or sing for 10 to 15 seconds.

## What's the quickest way to use it on a phone?

On iPhone, the fastest way is a button in Control Center. Apple has owned Shazam since 2018: it [announced it had completed the purchase](https://www.apple.com/newsroom/2018/09/apple-acquires-shazam-offering-more-ways-to-discover-and-enjoy-music/) on September 24 that year. Shazam is now built into the iPhone, so [you don't need the app](https://support.apple.com/en-us/118570) for the basics.

- **Control Center (iPhone or iPad):** open Control Center, tap the **+** button at the top, tap **Add a Control**, and choose **Recognize Music**. From then on, open Control Center and tap it when a song is playing. Touch and hold it, then tap **History**, to see past songs.
- **Siri:** say "Hey Siri, what is this song?" or "Hey Siri, identify this song." Apple says Siri uses Shazam, "so you don't need to install the Shazam app."
- **Headphones:** on Mac, Apple says Recognize Music works for songs "playing around you or on your device when you're wearing headphones."
- **Auto Shazam:** in the Shazam app, [touch and hold the Shazam button](https://support.apple.com/guide/shazam/dev9748744b6/web). It keeps identifying songs even when you switch apps or lock the phone, and saves them to your Shazam library. Tap the Shazam button again to turn it off.
- **Android:** there's a Shazam app for Android too, [Apple says](https://support.apple.com/guide/shazam/dev9748744b6/web). Pixel phones also have Google's **Now Playing**, which, [Google says](https://support.google.com/pixelphone/answer/7535326?hl=en), uses an on-device library to name songs playing nearby.

:::tip
No signal at a concert hall or in the car? [Apple says](https://support.apple.com/guide/shazam/devad6c028a7/web) the Shazam app "remembers the request" and identifies the song once you're back online, if it's in the Shazam catalog. Turn on Shazam notifications so you hear about it.
:::

## Is Shazam recording everything I say?

Apple says no. [Its Shazam guide says](https://support.apple.com/guide/shazam/dev9748744b6/web): "Shazam doesn't record or store the audio it detects, and Apple has no access to audio captured on device." The Shazam app does need permission to use your microphone.

Google says something similar for Now Playing on Pixel. Its help page says the app sends "a short digital audio fingerprint of the song to Google" and "doesn't send raw audio or background conversations to Google."

The same matching idea shows up somewhere you might not expect: your TV. Many smart TVs use automatic content recognition, which [The Markup](https://themarkup.org/privacy/2023/12/12/your-smart-tv-knows-what-youre-watching) calls "a Shazam-like service constantly running in the background." It compares what's on screen to a huge database so the TV knows what you're watching. Unlike Shazam, you don't press a button: it runs whenever the TV is on. Here's [how to turn off smart TV tracking](/blog/smart-tv-tracking-setting/).
