# Second blog post: ChatGPT and blood test reports (short design)

Date: 2026-12-31. Status: waiting for Jay's approval.

## Intent and why

Jay's mom asked whether it's safe to use ChatGPT for medical advice. What she wanted was help understanding her blood test report. The post answers that real situation for the blog's readers: adult children who forward guides to their parents, and parents searching on their own. It's the second guide in the "Using AI safely" hub.

## Goals

- **Post:** "How to use ChatGPT to understand your blood test report, safely" at `/blog/chatgpt-blood-test-report/`, with `hub: ai-safety` and `topic: AI`.
- **Honest answer:**
  - **Useful for:** explaining terms and what high or low values can mean in general, and preparing questions for the doctor.
  - **Risky for:** reference ranges that differ by lab, no knowledge of her history or medicines, sounding sure while being wrong, and privacy when uploading a report.
- **Opening story (Jay approved, no names):** the mother of someone on the Mivvi team asked whether it's safe to use ChatGPT to understand her blood test report. Use only that fact; invent nothing about results, conditions or what happened next.
- **For your parents:** five rules (cover name and ID before uploading; ask it to explain words, not to diagnose; trust the range printed on your report; take your questions to the doctor; if anything feels urgent, call the doctor, not the chatbot). Final wording follows the research.
- **A short section on the broader question** ("Is it safe for medical advice in general?") that answers in a few lines and says a fuller guide may follow.
- **Sources:** health authorities (for example the WHO's guidance on AI in health, and national health services on reading blood tests), published research on chatbot accuracy with medical questions, and OpenAI's own pages on data controls and training settings. Every claim is linked. No figure appears without a source.
- **Health standard:** a clear "Mivvi isn't a doctor; this is about using the tool safely, not medical advice" line near the top. No diagnosis or treatment advice anywhere.
- `relatedReels: chatgpt-confidence-trap`. Quick answers: 3–4 questions as people search them.

## New build piece: "Copy this prompt" box

- **Markdown syntax:** a block opened with `:::prompt` and closed with `:::`.
- **Rendered as:** `<figure class="prompt">` containing the prompt text in a `<pre>` (line breaks kept, HTML escaped), a "Copy this prompt" button (`data-copy-prompt`), and a status line that says "Copied".
- **Copy behavior:** the Clipboard API. If that fails, select the text so the reader can copy it by hand.
- **Look:** the brand's outlined box, cream background, large readable monospace-free text (Inter), and a button that meets touch-target size.
- **Markdown copies and `llms-full.txt`:** the prompt appears as a fenced block.
- **Tests:** the renderer escapes HTML inside a prompt, keeps line breaks, and supports two prompts in one post. The build test checks that the button is present.

## Approaches

- **Chosen: the existing blog system plus a reusable prompt block** (Jay approved adding the box).
- **Rejected: the prompt in an ordinary tip box.** Copying by hand is fiddly on a phone, which is where parents will read it.
- **Rejected: a separate "prompt library" page.** It's premature with one prompt; it can come later and reuse the same block.

## Non-goals

- No symptom checker or medicine advice.
- No screenshots of ChatGPT. The interface changes often and screenshots date fast.

## Process

Same as the first post. Research and draft in `content/blog/drafts/`, preview, then Jay reads it. Publishing happens only when Jay says so.
