---
title: Why can you tap your card without a PIN, and is tap to pay safe?
seoTitle: "Is tap to pay safe? Why no PIN is needed"
description: Tapping is usually safer than swiping, because each tap sends a one-time code that can't be reused. Phone wallets hide your real card number, and US law limits what you owe for fraud.
published: 2027-01-02
topic: Money
tags:
  - money
  - privacy
  - phones
boxTitle: Before your next tap
relatedReels:
  - bank-fraud-score
  - apple-pay-no-signal
forParents:
  - "Turn on purchase alerts in your bank's app. You'll hear about every charge right away."
  - "Check your statements often."
  - "Report any charge you don't recognize."
  - "If you lose your card, call the bank that issued it right away. In the US, speed matters most for debit cards."
  - "For extra protection, tap with Apple Pay or Google Wallet. Stores never get your real card number."
faq:
  - q: Is tap to pay safer than swiping a card?
    a: Usually, yes. Visa says every contactless tap creates a one-time code that is different from the data on the card's magnetic stripe, which makes counterfeit fraud much harder. EMVCo, the group that writes the chip card standards, says contactless uses cryptography that is more secure than magnetic stripe cards.
  - q: Can someone steal my card details by walking past me with a reader?
    a: Visa says a card or phone has to be within 2 inches of the terminal to pay, and that the store has to start the payment. It also says skimmed details are difficult to use for fraud and that "fraud from skimming is very unlikely and limited in scope." Each tap uses a one-time code, so copied data can't simply be replayed.
  - q: What happens if someone uses my lost card to tap and pay?
    a: In the US, the FTC says the most you can owe for unauthorized credit card charges is $50. For debit cards, it depends on how fast you report it, from $0 up to $500 or more if you wait past 60 days after your statement. Visa's Zero Liability policy says you won't be held responsible for unauthorized charges, as long as you report them quickly and meet its conditions.
sources:
  - Visa, Tap to pay, learn about contactless payments | https://usa.visa.com/pay-with-visa/contactless-payments/contactless-payments.html
  - Visa, Zero Liability policy | https://www.visa.com/en-us/personal/security/zero-liability-policy.html
  - EMVCo, EMV contactless chip | https://www.emvco.com/emv-technologies/contactless/
  - EMVCo, EMV payment tokenisation | https://www.emvco.com/emv-technologies/payment-tokenisation/
  - Apple, Apple Pay security and privacy overview | https://support.apple.com/en-us/101554
  - Google, Keep your payment info safe (Google Wallet Help) | https://support.google.com/wallet/answer/7643925?hl=en
  - FTC, Lost or stolen credit, ATM, and debit cards (2022) | https://consumer.ftc.gov/articles/lost-or-stolen-credit-atm-and-debit-cards
  - Which?, Contactless limit to jump to £100 in October, is it safe from fraud? (2021) | https://www.which.co.uk/news/article/contactless-limit-to-jump-to-100-in-october-is-it-safe-aINeq0l1pz2n
---
Tapping your card without a PIN feels like the riskier way to pay. In most cases it's the other way around. Every tap makes a fresh one-time code, so the details a thief could copy from a tap are much less useful than the ones stored on an old magnetic stripe.

Pay with your phone instead, and the store doesn't even get your real card number. Here's what happens in that second at the register, and who pays if something goes wrong.

## Why don't I need a PIN when I tap?

Tap to pay is designed to be quick, and the card's chip handles the security instead of you. [Visa says](https://usa.visa.com/pay-with-visa/contactless-payments/contactless-payments.html) a tap "takes just seconds". Leaving out the PIN is part of what makes it that fast.

That doesn't mean there's no protection. The code your card sends with each tap works only once (more on that below). In some countries there's also a ceiling on how much you can spend before the PIN comes back.

**An aside for the UK:** the UK has a published limit. [Which? reported](https://www.which.co.uk/news/article/contactless-limit-to-jump-to-100-in-october-is-it-safe-aINeq0l1pz2n) that from 15 October 2021, the most you can pay by contactless without a PIN rose from £45 to £100. Card issuers also cap the running total of contactless payments before they ask for a PIN, which Which? said would rise to £300. The rest of this post is about the US, where the rules work differently.

## What actually happens when I tap?

Your card's chip creates a one-time code for that payment and sends it to the reader along with your account details. [EMVCo](https://www.emvco.com/emv-technologies/contactless/), the industry group that writes the standards for chip cards, says "a one-time use security code is generated for every transaction to safeguard against fraud." The technical name for it is a cryptogram. Think of it as a ticket that's torn up the moment it's used.

:::diagram tap-vs-swipe
A stripe gives the same data every time. A tap sends a new code for each payment, so copying it is useless.
:::

[Visa says](https://usa.visa.com/pay-with-visa/contactless-payments/contactless-payments.html) the code is made "every time a contactless card or payment-enabled mobile/wearable device is used", and that it's "different than the code encoded on the magnetic stripe."

A few other details from Visa:

- **Distance:** the card or phone "must be within 2 inches of the terminal."
- **Double taps:** "you won't be billed twice, even if you accidentally tap twice."
- **Who starts it:** Visa says the technology "requires the merchant to initiate the payment."
- **One card at a time:** terminals "will only communicate with one card at a time", so tapping a wallet full of cards won't charge them all.

## Is tapping really safer than swiping?

Yes, in the ways that matter most. A magnetic stripe holds the same data every time, so a copied stripe can be used to make a fake card. A tap sends a code that changes with every payment.

[EMVCo says](https://www.emvco.com/emv-technologies/contactless/) contactless chips use "advanced cryptographic functions for more secure transactions than with traditional magnetic stripe cards." [Visa says](https://usa.visa.com/pay-with-visa/contactless-payments/contactless-payments.html) each contactless card "carries the same trusted security as a Visa contact chip card", the kind you insert, and that the one-time code makes counterfeit fraud much harder.

So if a reader offers tap or chip, use that rather than swiping.

## What's different when I pay with my phone?

Your phone pays with a stand-in number, not your real card number. This is called tokenization: the real number is swapped for a substitute. [EMVCo says](https://www.emvco.com/emv-technologies/payment-tokenisation/) it works by "removing the most valuable data to a fraudster" and "replacing it with a unique alternative value", which "reduces the value of stolen or compromised payments information."

- **Apple Pay:** when you add a card, your bank creates a "device-specific Device Account Number," [Apple says](https://support.apple.com/en-us/101554). For payments in stores, "neither Apple nor your device sends your actual payment card number." Each payment also gets "a transaction-specific dynamic security code." Apple also says it "doesn't store the original card numbers" of cards you add.
- **Google Wallet:** [Google says](https://support.google.com/wallet/answer/7643925?hl=en) your card is replaced by a virtual card "with a randomly generated number that replaces your actual card number", and that this virtual card is what "is shared with the merchant when you pay in-store."

Phones add one more lock. Apple says you "must authenticate using Face ID, Touch ID, or your passcode" to pay, except for cards you've set up for Express Mode, such as transit cards. Google says you "must set up a screen lock" to pay in stores with Google Wallet.

That's why a phone wallet adds protection. The store never receives your real card number.

## Can someone skim my card through my wallet or bag?

It's very unlikely to be worth it for a thief. [Visa says](https://usa.visa.com/pay-with-visa/contactless-payments/contactless-payments.html) "it is difficult to use skimmed cardholder information for fraudulent purchases" and that "fraud from skimming is very unlikely and limited in scope."

Several things work against a thief at once. Visa says the card has to be within 2 inches of a reader, and the payment has to be started by a store's terminal. And each tap's code is made for one payment only.

:::warning
A card that's lost or stolen is a more ordinary risk, because someone else may try to use it. Keep cards out of open bags and back pockets, and call your bank the moment one goes missing.
:::

## Who pays if someone uses my card?

In the US, federal law caps what you owe, and card networks often cover the rest. The rules are different for credit and debit cards, and for debit, timing is everything.

:::stat $50
is the most you can be made to pay for unauthorized charges on a lost or stolen credit card, [according to the FTC](https://consumer.ftc.gov/articles/lost-or-stolen-credit-atm-and-debit-cards).
:::

The [FTC's rules](https://consumer.ftc.gov/articles/lost-or-stolen-credit-atm-and-debit-cards) for a lost or stolen debit card:

- **Reported before anyone uses it:** you owe $0.
- **Within 2 business days of learning it's gone:** up to $50.
- **After 2 business days, but within 60 days of your statement:** up to $500.
- **More than 60 days after your statement:** you could lose all the money taken, and possibly more from linked accounts.

If only your card number is stolen and you still have the card, the FTC says you're not responsible for unauthorized credit card charges. For debit cards, you're not responsible if you report it within 60 days after your statement is sent.

On top of the law, [Visa's Zero Liability policy](https://www.visa.com/en-us/personal/security/zero-liability-policy.html) says you "won't be held responsible for unauthorized charges made with your account or account information." Banks must replace the money "within five business days of notification." There are conditions. You must report it right away and take care of your card, and the policy doesn't apply to certain commercial and anonymous prepaid cards. Check your own bank's terms.

:::tip
Lost your phone? Apple says you can [put it in Lost Mode](https://support.apple.com/en-us/101554) to suspend Apple Pay without canceling your cards, and erasing it with Find My removes the ability to pay. Your bank can also suspend the cards, even if the phone is offline.
:::
