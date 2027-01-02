---
title: Why does a QR code still scan when part of it is torn or covered?
seoTitle: "Why QR codes still scan when damaged or covered"
description: QR codes carry spare data, so a reader can rebuild what's missing. At the highest setting, about 30% of the code can be damaged and it still reads.
published: 2027-01-02
topic: Everyday
tags:
  - phones
  - privacy
  - money
boxTitle: Before you scan a QR code
forParents:
  - "Before you tap the web address your phone shows, read it. Check for misspellings or switched letters."
  - "Don't scan a code that is a sticker over another code or looks tampered with."
  - "To pay for parking, use the parking company's app from your app store, or type its web address yourself."
  - "Don't scan a QR code in an email or text you weren't expecting, especially one that says to act now."
  - "Scan with your phone's built-in camera. You don't need a separate scanner app."
faq:
  - q: How much of a QR code can be covered and still scan?
    a: It depends on the error correction level chosen when the code was made. There are four levels, L, M, Q and H, which can recover roughly 7%, 15%, 25% and 30% of the code. Level M, at 15%, is the one most often used, according to Denso Wave, the company that invented the QR code.
  - q: Why do QR codes have three big squares in the corners?
    a: They're position detection patterns. They tell the camera where the code is and which way it's turned, so it can be read from any direction. Denso Wave picked a black and white ratio of 1:1:3:1:1 for them because it was the ratio least likely to show up on other printed matter.
  - q: How do I know if a QR code is a scam?
    a: You often can't tell by looking at the code itself, so look at where it takes you. Check the web address your phone shows before you open it, and watch for a sticker placed over the real code, a trick the FTC has seen on parking meters. Be wary of codes in emails or texts you weren't expecting, and don't enter payment details on a site you reached by scanning.
sources:
  - Denso Wave, Error correction feature | https://www.qrcode.com/en/about/error_correction.html
  - Denso Wave, What is a QR Code? | https://www.qrcode.com/en/about/
  - Denso Wave, History of QR Code | https://www.qrcode.com/en/history/
  - Denso Wave, QR Code size (margin) | https://www.qrcode.com/en/howto/code.html
  - Denso Wave, FAQ | https://www.qrcode.com/en/faq.html
  - Denso Wave, QR Code development story | https://www.denso-wave.com/en/technology/vol1.html
  - Keyence, What is a QR code? | https://www.keyence.com/ss/products/auto_id/codereader/basic_2d/qr.jsp
  - Keyence, Types of 2D codes | https://www.keyence.com/resources/types-of-2d-codes_689112002.jsp
  - Scandit, How QR code personalization works | https://www.scandit.com/blog/how-qr-code-personalization-works-an-in-depth-look-at-qr-code-error-correction/
  - FTC, Scammers hide harmful links in QR codes to steal your information (2023) | https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information
  - FTC, See a QR code parked somewhere? Don't scan it…yet! (2026) | https://www.consumer.ftc.gov/consumer-alerts/2026/09/see-qr-code-parked-somewhere-dont-scan-ityet
  - FBI IC3, Cybercriminals tampering with QR codes to steal victim funds (2022) | https://www.ic3.gov/PSA/2022/PSA220118
  - US Postal Inspection Service, Quishing | https://www.uspis.gov/news/scam-article/quishing
---
A QR code carries spare copies of its own information. That's why a code on a crumpled receipt or a scratched sign still works: your phone rebuilds the missing part from the extras.

At the highest setting, about 30% of a QR code can be damaged or covered and it still reads. It's also why some codes can have a logo sitting right in the middle.

## Why does a QR code still work when part of it is missing?

Because it's built with error correction, extra data that lets the reader fill in what it can't see. [Denso Wave](https://www.qrcode.com/en/about/error_correction.html), the company that invented the QR code, says it "has error correction capability to restore data if the code is dirty or damaged."

:::diagram qr-error-correction
Spare data lets a damaged code still scan. A sticker over a real code is the scam to check for.
:::

The extra data comes from something called a Reed-Solomon code. That's a piece of math that adds carefully calculated spare information alongside the real message. If some squares are smudged or torn away, the reader uses the spares to work out what the missing part said. Denso Wave notes it's the same kind of method used for music CDs.

[Keyence](https://www.keyence.com/ss/products/auto_id/codereader/basic_2d/qr.jsp), a maker of code readers, puts it simply: the Reed-Solomon code "is applied to restore the data when a part of QR code is missing or damaged."

## How much of a QR code can be damaged?

Roughly 7% to 30%, depending on a setting picked when the code was made. There are four error correction levels. [Keyence lists](https://www.keyence.com/resources/types-of-2d-codes_689112002.jsp) how much of the code each one can lose:

- **Level L:** about 7%
- **Level M:** about 15%
- **Level Q:** about 25%
- **Level H:** about 30%

:::stat 30%
At the highest error correction level, H, about 30% of a QR code can be damaged and it can still be read, [according to Keyence](https://www.keyence.com/resources/types-of-2d-codes_689112002.jsp).
:::

There's a trade-off. More spare data means less room for the real message, so the code gets bigger or denser. Denso Wave says a higher level improves error correction, but it also makes the code bigger.

So whoever makes the code picks a level to suit where it will live. [Denso Wave says](https://www.qrcode.com/en/about/error_correction.html) level M (15%) is the one most often chosen. Level L suits a clean place where the code needs to hold a lot of data. Level Q or H suits a factory, where codes get dirty.

## What are the three big squares in the corners for?

They tell the camera where the code is and which way up it is. These are called position detection patterns, and [Keyence notes](https://www.keyence.com/resources/types-of-2d-codes_689112002.jsp) they sit in three corners of the code.

Because the camera can find those three squares at any angle, the code is "readable from any direction in 360°," [Denso Wave says](https://www.qrcode.com/en/about/). You don't have to line your phone up the right way.

The squares weren't chosen at random. The team at Denso Wave needed a pattern that wouldn't be confused with anything else printed nearby, so, [the company says](https://www.qrcode.com/en/history/), they did an exhaustive survey of the ratio of white to black areas on printed matter. They picked the ratio that appeared least often: 1:1:3:1:1. Run a line across one of the corner squares and the black and white bands come in those widths: black 1, white 1, black 3, white 1, black 1. The company says the marks made high-speed reading possible.

QR codes also need a blank border. [Denso Wave says](https://www.qrcode.com/en/howto/code.html) a QR code needs a clear margin four modules wide (four of its little squares) on every side, where nothing is printed.

## Why do some QR codes have a logo in the middle?

Because of that spare data. A logo hides some of the code's squares, much like a patch of damage would. If the hidden part is smaller than what the code's error correction level can recover, the reader can still fill in the rest.

That doesn't mean any design will work. Denso Wave, in [its FAQ](https://www.qrcode.com/en/faq.html), warns that people "must be careful about deforming the code by overlaying it with an illustration or putting a design on it." If the code is distorted, it says, error correction may not be able to help. It also recommends printing codes black on a white background.

Denso Wave does make its own design-friendly version, the Frame QR, which [the company says](https://www.denso-wave.com/en/technology/vol1.html) has "a canvas field in the code" for pictures.

## Who invented the QR code, and why?

A team at Denso Wave, then a division of Denso Corporation, released it in 1994. [The company says](https://www.qrcode.com/en/history/) ordinary barcodes couldn't hold enough information, and users asked for a code that could hold more, including Japanese characters. Denso Wave says the idea came from requests from its [manufacturing sites](https://www.denso-wave.com/en/technology/vol1.html).

The car industry was an early user. Denso Wave says the auto industry adopted the QR code for its electronic kanban, a system for managing work from production to shipping. [Scandit](https://www.scandit.com/blog/how-qr-code-personalization-works-an-in-depth-look-at-qr-code-error-correction/), which makes scanning software, says the codes were invented "to track parts used for automobile production."

The name is short for "quick response." Denso Wave kept the patent rights but [declared](https://www.qrcode.com/en/history/) it would not exercise them, and the ISO made it an international standard in 2000. Today, [Denso Wave's FAQ](https://www.qrcode.com/en/faq.html) says no application or fee is needed to use one.

## Can a QR code be a scam?

Yes. A QR code often holds a web link you can't read with your eyes, and scammers use that. The [US Postal Inspection Service](https://www.uspis.gov/news/scam-article/quishing) calls it quishing, "short for QR code phishing." The warnings below come from US agencies, but the tricks aren't limited to the US.

**Stickers on parking meters.** The [FTC says](https://www.consumer.ftc.gov/consumer-alerts/2026/09/see-qr-code-parked-somewhere-dont-scan-ityet) people have reported scammers covering real QR codes on parking meters with a code of their own. The fake code leads to a site that can steal your money, your personal information, or both.

**Codes in emails and texts.** The [FTC also warns](https://consumer.ftc.gov/consumer-alerts/2023/12/scammers-hide-harmful-links-qr-codes-steal-your-information) that scammers may send a QR code by text or email and make up a reason to scan it. The urgency is the trick. The FTC calls those reasons "all lies they tell you to create a sense of urgency."

The FBI's [Internet Crime Complaint Center](https://www.ic3.gov/PSA/2022/PSA220118) says criminals "tamper with both digital and physical QR codes to replace legitimate codes with malicious codes," sending people to sites that ask for login and payment details. A bad code can also lead to harmful software, it says.

:::warning
Error correction makes a QR code hard to break, but it does nothing to tell you who made it. A fake sticker scans just as smoothly as the real code underneath.
:::

## How do you check a QR code before you tap?

Look at the link, then decide. Your phone usually shows the web address before it opens it.

- **Read the address first.** The FTC notes that many QR readers preview the link, and says to "make sure there are no spelling mistakes or switched letters in the link before you click."
- **Check for a sticker.** The FBI says to make sure a physical code hasn't been tampered with, such as a sticker placed over the original.
- **Pay for parking through the official app.** The FBI advises downloading apps from your phone's app store, not from a QR code, and typing in a web address you know and trust instead of paying through a site you reached by scanning.
- **Skip codes you weren't expecting.** The FTC says not to scan a code in an email or text you weren't expecting, especially one that urges you to act right away. If it might be real, contact the company using a phone number or website you know.
- **Use your camera.** The FBI says not to download a separate QR scanner app, since most phones have one built into the camera.
- **Keep your phone updated.** The FTC suggests updating your phone's software and apps, and using strong passwords and multi-factor authentication.

If you did scan a bad code and entered a password, the FTC says to change it anywhere you use it, check your card and bank statements, and report it at [ReportFraud.ftc.gov](https://reportfraud.ftc.gov). For more on protecting family from scams, see [how to protect your parents from AI voice scam calls](/blog/protect-parents-ai-voice-scams/).
