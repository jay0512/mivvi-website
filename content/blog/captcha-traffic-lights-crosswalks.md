---
title: Why do CAPTCHAs make you click on traffic lights and crosswalks?
seoTitle: "Why CAPTCHAs ask you to click traffic lights"
description: The "I'm not a robot" tests long doubled as free work, reading old books and Street View photos. Today the checkbox mostly watches how you behave, so often there's no puzzle.
published: 2027-01-02
topic: AI
tags:
  - tech
  - privacy
boxTitle: Getting past "I'm not a robot"
forParents:
  - "If a picture is hard, click the reload arrow to get a new one."
  - "If pictures don't work for you, choose the audio challenge."
  - "Keep your browser up to date. Google says it matters."
  - "Keep JavaScript turned on."
  - "If you use a VPN or a busy shared network, try again without it. Both can make you look like a bot."
  - "If a CAPTCHA tells you to press keys, open a Run box or paste a command, close the page. A real one never does."
faq:
  - q: Did CAPTCHAs really help digitize old books?
    a: Yes. The original reCAPTCHA, built at Carnegie Mellon University, showed people two words. One was already known and checked that you were human. The other came from a scanned book or newspaper that a computer couldn't read, and your answer helped transcribe it. A 2008 paper in Science says it transcribed over 440 million words in its first year.
  - q: Why is there sometimes no puzzle at all?
    a: Google says its "I'm not a robot" checkbox can pass you straight through, and only shows a puzzle when its risk check isn't confident you're human. Its newest version, reCAPTCHA v3, never shows a puzzle. It gives each visit a score from 0.0 to 1.0, and the website decides what to do with it.
  - q: Can a "verify you are human" page be a scam?
    a: Yes. Microsoft has warned about fake CAPTCHA pages, a trick called ClickFix, that tell you to press Windows + R, paste something and press Enter. That pastes a hidden command that can install malware built to steal information from your computer. A real CAPTCHA never asks you to run anything.
sources:
  - Science (via Carnegie Mellon University), reCAPTCHA - Human-Based Character Recognition via Web Security Measures (2008) | https://www.cs.cmu.edu/~biglou/reCAPTCHA_Science.pdf
  - Google, Teaching computers to read - Google acquires reCAPTCHA (2009) | https://googleblog.blogspot.com/2009/09/teaching-computers-to-read-google.html
  - TechCrunch, Google now using reCAPTCHA to decode Street View addresses (2012) | https://techcrunch.com/2012/03/29/google-now-using-recaptcha-to-decode-street-view-addresses/
  - Google Online Security Blog, Street View and reCAPTCHA technology just got smarter (2014) | https://security.googleblog.com/2014/04/street-view-and-recaptcha-technology.html
  - Google Online Security Blog, Are you a robot? Introducing "No CAPTCHA reCAPTCHA" (2014) | https://security.googleblog.com/2014/12/are-you-robot-introducing-no-captcha.html
  - Google for Developers, reCAPTCHA versions | https://developers.google.com/recaptcha/docs/versions
  - Google for Developers, reCAPTCHA v3 | https://developers.google.com/recaptcha/docs/v3
  - Google for Developers, reCAPTCHA FAQ | https://developers.google.com/recaptcha/docs/faq
  - Google Cloud, reCAPTCHA | https://cloud.google.com/security/products/recaptcha
  - Google reCAPTCHA Help | https://support.google.com/recaptcha/?hl=en
  - Google Search Help, Unusual traffic from your computer network | https://support.google.com/websearch/answer/86640?hl=en
  - The Register, Google's reCAPTCHA favors Google account users (2019) | https://www.theregister.com/2019/06/28/google_recaptcha_favoring_google/
  - ETH Zurich (arXiv), Breaking reCAPTCHAv2 (2024) | https://arxiv.org/html/2409.08831v1
  - UC Irvine, New findings on CAPTCHAs attract worldwide attention (2023) | https://ics.uci.edu/2023/09/14/new-findings-on-captchas-attract-worldwide-attention/
  - Microsoft Security Blog, Think before you ClickFix (2025) | https://www.microsoft.com/en-us/security/blog/2025/08/21/think-before-you-clickfix-analyzing-the-clickfix-social-engineering-technique/
  - NCSC New Zealand, Compromised websites serving ClickFix pages (2026) | https://www.ncsc.govt.nz/alerts/compromised-websites-serving-clickfix-pages/
---
For years, the "prove you're not a robot" test was also a job. When you typed a blurry word into a box, you were often helping a computer read an old book or newspaper. Later, some of those tests showed house numbers from Google's Street View photos.

Today the puzzle matters less than you'd think. The checkbox is mostly watching how you behave, which is why you sometimes get waved through with no puzzle at all.

## Why do CAPTCHAs make you click on traffic lights and crosswalks?

Because picking objects out of a photo was easy for people and hard for computers. When Google [introduced its picture puzzles in 2014](https://security.googleblog.com/2014/12/are-you-robot-introducing-no-captcha.html), it called them "a classic Computer Vision problem of image labeling", and said tapping photos was much easier on a phone than typing squiggly letters.

The pictures are mostly street scenes. Researchers at ETH Zurich [list the objects they found](https://arxiv.org/html/2409.08831v1) in Google's image challenges, including bicycles, buses, cars, fire hydrants, crosswalks and stairs.

So is every click training a self-driving car? No source we found says so. Google's [current reCAPTCHA page](https://cloud.google.com/security/products/recaptcha) says the data it gathers "is used only for reCAPTCHA's operation and security, not for personalized advertising by Google."

## Did typing CAPTCHAs really help digitize books?

Yes, and that's where the name reCAPTCHA comes from. It was built by Luis von Ahn and colleagues at Carnegie Mellon University, and [their 2008 paper in Science](https://www.cs.cmu.edu/~biglou/reCAPTCHA_Science.pdf) explains how it worked.

Scanning software can't read about 20% of the words in old print with faded ink and yellowed pages, the paper says. So reCAPTCHA showed you two words. One was a "control word" it already knew, which checked that you were human. The other was an "unknown word" the computer couldn't read. If you got the control word right, your answer to the other one counted as a vote. When enough people agreed, the word was solved.

It worked. Checked against New York Times articles typed up by professionals, reCAPTCHA got 99.1% of words right.

:::stat 17,600
books' worth of text transcribed by people solving reCAPTCHAs in the system's first year, more than 440 million words, [according to the 2008 Science paper](https://www.cs.cmu.edu/~biglou/reCAPTCHA_Science.pdf).
:::

The authors estimated people typed more than 100 million CAPTCHAs every day, which adds up to "hundreds of thousands of human hours per day." reCAPTCHA turned some of that time into something useful.

## Why did Google buy reCAPTCHA?

To read books and newspapers, and to fight spam. [Google announced the purchase](https://googleblog.blogspot.com/2009/09/teaching-computers-to-read-google.html) in September 2009, when reCAPTCHA protected more than 100,000 websites. Google said it would use the technology for "fraud and spam protection for Google products" and "to improve our books and newspaper scanning process."

Google then tried the same idea with its maps. In 2012, [Google told TechCrunch](https://techcrunch.com/2012/03/29/google-now-using-recaptcha-to-decode-street-view-addresses/) it was "running an experiment in which characters from Street View images are appearing in CAPTCHAs." A spokesperson added, "We often extract data such as street names and traffic signs from Street View imagery to improve Google Maps."

By 2014, Google said [its own software could read](https://security.googleblog.com/2014/04/street-view-and-recaptcha-technology.html) hard Street View house numbers with 90% accuracy. The same software could solve the hardest distorted text reCAPTCHA puzzles with over 99% accuracy. That was a problem for the old wavy-letter test.

## What does the "I'm not a robot" box actually check?

Mostly how you behaved before you clicked it. Google says the checkbox uses an "Advanced Risk Analysis" system that looks at your "entire engagement with the CAPTCHA—before, during, and after", [according to its 2014 announcement](https://security.googleblog.com/2014/12/are-you-robot-introducing-no-captcha.html). If it's confident you're human, you're through. If it "can't confidently predict" that, you get a puzzle.

:::diagram captcha-checks
The click is the last step. Most of the check happens before it, from how you use the page.
:::

Google's [developer page](https://developers.google.com/recaptcha/docs/versions) says the checkbox will "either pass the user immediately" or challenge them. Other versions skip the checkbox:

- **Invisible reCAPTCHA:** runs when you press one of the site's own buttons, such as submit. By default, "only the most suspicious traffic will be prompted to solve a captcha."
- **reCAPTCHA v3:** never shows a puzzle. [Google says](https://developers.google.com/recaptcha/docs/v3) it "will never interrupt your users." Instead, it gives each visit a score from 0.0 to 1.0, where "1.0 is very likely a good interaction, 0.0 is very likely a bot." The website decides what to do, for example asking a low scorer for extra verification, like a code sent by email.

To make those calls, [Google says](https://cloud.google.com/security/products/recaptcha) reCAPTCHA looks at signals "including user behavior, device information, IP addresses, and historical interaction patterns."

## Why do the puzzles feel harder than they used to?

Partly because computers got good at them. In a [2023 UC Irvine study](https://ics.uci.edu/2023/09/14/new-findings-on-captchas-attract-worldwide-attention/), 1,400 people solved 14,000 CAPTCHAs, and the researchers found that "bots outperform humans, both in terms of solving time and accuracy." In 2024, [ETH Zurich researchers reported](https://arxiv.org/html/2409.08831v1) their software could solve 100% of Google's image challenges.

So the puzzle is less of a test than it was, and the signals around it count for more. The ETH Zurich team found Google's image test "is heavily based on cookie and browser history data". In their tests, having cookies and history cut the usual number of puzzles from 5 to 2. In 2019, [The Register reported](https://www.theregister.com/2019/06/28/google_recaptcha_favoring_google/) on research finding that reCAPTCHA v3 gave higher scores to people signed in to a Google account, and lower scores to people using a VPN, a proxy or Tor.

So if you block cookies or use a VPN, this research suggests you may look less like a regular visitor and see more puzzles.

## What should I do if I keep failing CAPTCHAs?

Start with the simple fixes Google itself suggests.

- **Get a new picture:** if one is too hard, [Google's help page](https://support.google.com/recaptcha/?hl=en) says to "click the reload button next to the image to get another one."
- **Try the audio version:** click "Get an audio challenge." If it won't play, Google says you can download the audio as an MP3.
- **Update your browser:** Google says to "make sure your browser is fully updated" and that JavaScript is turned on.
- **Turn off extensions for a moment:** Google suggests "disabling plugins that might conflict with reCAPTCHA."
- **Do it last:** the check expires after a while, so Google suggests solving it just before you press submit.
- **Try without the VPN:** [Google says](https://support.google.com/websearch/answer/86640?hl=en) "some VPNs and tunnel services cause all traffic to be blocked." Shared networks at work, school or a cafe can trigger it too, if someone else on them is sending automated traffic.
- **Check for malware:** Google says "some malware can cause Google to show this message" about unusual traffic.
- **Wait and retry:** Google's [FAQ](https://developers.google.com/recaptcha/docs/faq) notes your internet provider may have given you an address recently linked to abuse, or the site may be under attack. Trying again later can help.

## Can a "verify you are human" page be a scam?

Yes. Criminals now copy the look of a CAPTCHA to trick you into infecting your own computer. [Microsoft calls it ClickFix](https://www.microsoft.com/en-us/security/blog/2025/08/21/think-before-you-clickfix-analyzing-the-clickfix-social-engineering-technique/). A hacked website shows what looks like a reCAPTCHA or Cloudflare check. Clicking it secretly copies a command. Then the page tells you to press Windows + R, paste and press Enter, or to do the same in Windows Terminal or PowerShell.

That command can install malware. The kind Microsoft saw most often was an "infostealer", built to steal information from your computer.

:::warning
A real CAPTCHA only asks you to click, tap pictures or type what you see or hear. If a "verification" page asks you to press keys, open a Run box or paste anything, close the page. If you already did it, New Zealand's national cyber security agency [advises](https://www.ncsc.govt.nz/alerts/compromised-websites-serving-clickfix-pages/) running a security scan and resetting your passwords.
:::

If you help a parent with their computer, it's worth showing them what a real CAPTCHA looks like, and the one thing it never asks for. For more ways to keep them safe, see [how to protect your parents from AI voice scams](/blog/protect-parents-ai-voice-scams/).
