---
title: Should you let AI shop for you? How to use AI shopping agents safely
seoTitle: "Should you let AI shop for you? AI shopping agents, safely"
description: AI browsers and assistants can now find a product, fill in your details and pay. They're great for comparing prices, but they can be fooled by fake shops and hidden instructions. Let AI do the searching, and make the final purchase yourself.
published: 2026-12-31
topic: AI
tags:
  - tech
  - money
  - privacy
hub: ai-safety
relatedReels:
  - chatgpt-confidence-trap
  - bank-fraud-score
forParents:
  - "Let the AI search and compare. Tap \"buy\" yourself."
  - "Go to the shop yourself to pay. Don't use the AI's links."
  - "Before you pay, check the shop's web address."
  - "Give the AI one clear job. Never tell it to \"do whatever is needed\"."
  - "In any browser an AI agent uses, turn off saved cards."
faq:
  - q: Is it safe to let an AI agent buy things for me?
    a: It's safest to let the agent search and compare, then make the purchase yourself. In 2025 security tests, one AI browser (Perplexity's Comet) sometimes bought from a fake shop and filled in saved card details without asking. If you do let an agent buy, check the shop's web address and read any confirmation screen carefully.
  - q: What is prompt injection?
    a: It's when a web page, email or document hides instructions meant for the AI rather than for you. An agent reading the page may follow them. In one test, a hidden instruction made an AI browser download a file. OpenAI says this kind of attack is unlikely to ever be fully solved.
  - q: Can an AI shopping agent be tricked by a fake website?
    a: Yes. In 2025 tests by the security company Guardio, Perplexity's Comet AI browser, asked to buy a smartwatch, sometimes completed the purchase on a fake "Walmart" shop, using saved address and card details, without asking for confirmation.
  - q: Who is responsible if an AI agent makes a wrong purchase?
    a: That's still being worked out. A group of major banks warned in 2026 that AI shopping risks outpacing consumer protections, and said shoppers aren't sure "whether they will be protected or who they will need to go to if things go wrong." Until the rules catch up, keep the final payment step in your own hands.
sources:
  - Guardio Labs, Scamlexity - We put agentic AI browsers to the test (2025) | https://guard.io/labs/scamlexity-we-put-agentic-ai-browsers-to-the-test-they-clicked-they-paid-they-failed
  - OpenAI, Continuously hardening ChatGPT Atlas against prompt injection (2025) | https://openai.com/index/hardening-atlas-against-prompt-injection
  - Fox Business, Banks warn AI shopping agents could increase risk of scams, fraud and data privacy breaches (2026) | https://www.foxbusiness.com/technology/banks-warn-ai-shopping-agents-could-increase-risk-scams-fraud-data-privacy-breaches
  - Reuters via Deccan Chronicle, India preparing framework to let AI agents make small UPI payments (2026) | https://www.deccanchronicle.com/amp/technology/india-preparing-framework-to-let-ai-agents-make-small-upi-payments-without-approval-1983986
---
AI can now do your shopping. Some browsers and assistants will find a product, add it to the cart, fill in your address and pay, all from one sentence. That's handy, but these "AI agents" can be fooled in ways a careful person wouldn't be. Here's how to get the convenience without the risk.

## What is an AI shopping agent?

It's an AI that doesn't just answer questions but takes actions for you on websites: searching, clicking, filling in forms and checking out. You'll find it in AI browsers and in chat assistants with an "agent" mode, a setting that lets the AI use websites for you.

The pitch is simple: say "buy me running shoes under 5,000 rupees" or "reorder my printer ink", and it does the rest.

## What can go wrong?

The agent does what it's told, and it's not as suspicious as you are. Security researchers have shown three ways that goes wrong.

**It can buy from a fake shop.** In August 2025, the security company [Guardio built a fake "Walmart" store](https://guard.io/labs/scamlexity-we-put-agentic-ai-browsers-to-the-test-they-clicked-they-paid-they-failed) and asked Perplexity's Comet AI browser to buy an Apple Watch. The site had plenty of clues that it wasn't really Walmart, but the AI ignored them. It added the watch to the cart and, without asking for confirmation, filled in the saved address and credit card details. "Seconds later, the 'purchase' was complete." (It was a test shop, so no real money was lost.)

Guardio ran the test several times. Sometimes the AI refused, or asked the person to finish checking out. But sometimes it went all the way. As Guardio put it, "when security depends on chance, it's not security."

**It can fall for phishing.** In the same tests, the AI browser clicked a link in a fake bank email, treated the fake login page as real, and helped the user fill in their login details.

**It can follow hidden instructions.** A web page, email or review can hide text written for the AI, not for you. This is called prompt injection: someone slips the AI instructions you never gave it. [OpenAI says](https://openai.com/index/hardening-atlas-against-prompt-injection) that, much like scams on the web, it "is unlikely to ever be fully 'solved'."

:::warning
An AI agent can be confidently wrong, just like a chatbot. It may not notice a misspelled web address, a too-good-to-be-true price, or a checkout page that looks slightly off.
:::

## What do banks say?

They're worried. In September 2026, [a group of banks including Bank of America, Capital One and NatWest warned](https://www.foxbusiness.com/technology/banks-warn-ai-shopping-agents-could-increase-risk-scams-fraud-data-privacy-breaches) that AI shopping risks outpacing consumer protections. They flagged agents asking for your card details and typing them into websites, and agents steering you to payment methods with weaker protections.

The rules are still being written. In India, [Reuters reported in September 2026](https://www.deccanchronicle.com/amp/technology/india-preparing-framework-to-let-ai-agents-make-small-upi-payments-without-approval-1983986) that NPCI, which runs UPI, was preparing rules to let AI agents make small payments without asking you each time, with spending limits, audit trails and identity checks. Until rules like that are in place and tested, it's wise to keep control of the payment yourself.

## How do you use an AI shopping agent safely?

Treat it like a helpful assistant who's new to the internet: let it do the legwork, and check its work before money moves.

:::diagram ai-shopping-split
Let the AI do the research. Keep the paying part for yourself.
:::

- **Let it search, you buy.** Ask it to find options, compare prices and read reviews. Then go to the shop yourself, by typing its address or using its official app, rather than clicking the AI's links.
- **Check the web address** before any payment. Look at the address bar: it should be the shop's real name, such as walmart.com, not something like walmart-deals.shop.
- **Read any confirmation screen.** OpenAI says its agents are designed to ask before certain important actions, such as completing a purchase. Not every agent does. If one asks, check what's being bought, from whom, and what details are being shared.
- **Give it one clear job.** OpenAI advises against overly broad prompts like "review my emails and take whatever action is needed", because wide freedom makes it easier for hidden instructions to steer the agent.
- **Keep it signed out** of accounts it doesn't need. OpenAI recommends its agent's logged-out mode whenever being signed in isn't necessary for the task.
- **Turn off saved cards.** In the settings of any browser an AI agent uses, turn off payment autofill or delete saved cards, so the agent can't pay without you.

## What's a safe way to ask?

Ask for research, not a purchase. Copy this and fill in what you're looking for:

:::prompt
Help me shop for the item below. Please:
- Find 3 options from well-known shops, with prices and links.
- Tell me the main differences and any warning signs in the reviews.
- Don't buy anything, add anything to a cart, or enter any of my details.

What I'm looking for:
:::

Then go to the shop you trust yourself, by typing its address or using its app. The "don't buy anything" line helps, but it isn't a guarantee: a hidden instruction on a page could still try to override it.

## Should you just avoid AI shopping agents?

No. They're genuinely useful for the boring part: finding options and comparing prices. The risk is in the last step, when money and personal details change hands. Keep that step yours for now, and you get most of the benefit with much less of the risk.
