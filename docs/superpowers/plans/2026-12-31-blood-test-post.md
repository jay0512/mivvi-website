# Blood test post and prompt box: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add a reusable "Copy this prompt" Markdown block, then research and draft the second blog post for Jay's approval.

**Architecture:** `:::prompt` becomes a new block in `src/markdown.mjs`. Copying is handled in `src/app.js` and styled in `src/styles.css`. The post is a Markdown file published through the existing blog system.

**Tech stack:** Node 22 and `node:test`. No dependencies.

**Spec:** `docs/superpowers/specs/2026-12-31-blood-test-post-design.md`

## Global constraints

- No npm dependencies. Brand rules as in the blog spec: ink on yellow; Inter; 3px outlines.
- No medical advice or diagnosis in the post. Every claim is linked to a source. The story uses only the fact Jay approved.
- Publishing waits for Jay's explicit approval.

## Review focus

1. **HTML or `:::` markers inside a prompt** must be escaped and must not end the block early. A blank line inside a prompt must not split it. Test in Task 1 (`prompt keeps blank lines`).
2. **Two prompts in one post** need unique ids, so each copy button targets its own text. Test in Task 1.
3. **No clipboard permission** (an insecure context): the text gets selected instead, and the status line says so. Checked manually in Task 2.

---

### Task 1: The `:::prompt` block

**Files:** Modify `src/markdown.mjs`, `tests/markdown.test.mjs`, `tests/fixtures/content/blog/full-post.md` and `tests/build.test.mjs`.

**Interfaces:**
- Produces this markup:

```html
<figure class="prompt">
  <figcaption>Copy this prompt</figcaption>
  <pre id="prompt-N">…escaped text…</pre>
  <button class="btn btn-ink" type="button" data-copy-prompt="prompt-N">Copy this prompt</button>
  <span class="prompt-status" aria-live="polite"></span>
</figure>
```

  N counts from 1 within each post.

- [ ] **Step 1: Write the failing tests.**
  - `prompt block renders figure with pre and button`: `:::prompt\nExplain <b>this</b>\n:::` contains `<pre id="prompt-1">Explain &lt;b&gt;this&lt;/b&gt;</pre>` and `data-copy-prompt="prompt-1"`
  - `prompt keeps blank lines`: `:::prompt\na\n\nb\n:::` gives a pre text of `a\n\nb`
  - `two prompts get unique ids`: `prompt-1` and `prompt-2`
  - In the build test: the full-post fixture page contains `data-copy-prompt`
- [ ] **Step 2:** Run `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement it** in `renderMarkdown`. Lines between `:::prompt` and `:::` are kept verbatim (already escaped) and joined with `\n`. No inline formatting is applied inside a prompt.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit.**

### Task 2: Copy behavior and styles

**Files:** Modify `src/app.js` and `src/styles.css`.

- [ ] **Step 1: Copy behavior.** Clicking `[data-copy-prompt]` calls `navigator.clipboard.writeText` on the pre's text, and the status line says "Copied. Paste it into ChatGPT." If that fails, select the pre's contents with a Range, and the status line says "Selected. Press copy on your phone."
- [ ] **Step 2: Styles.** `.prompt` gets a cream background, `--line` border, `--radius` corners and `--pop-sm` shadow, with padding 18–24px. The `pre` uses Inter (not monospace), 1.05rem, `white-space: pre-wrap`, and normal word-break. The print CSS keeps the prompt and hides the button.
- [ ] **Step 3: Check it** in the browser with the fixture post at 375px and 1300px: there's no horizontal scroll, and clicking copies (or selects in the fallback). In the Markdown copy, the prompt appears as a fenced block (`postBodyText` already passes the raw body through, so `:::prompt` stays readable; check this).
- [ ] **Step 4: Commit.**

### Task 3: Research and draft (Jay approves before publishing)

**Files:** Create `content/blog/drafts/chatgpt-blood-test-report.md` and `content/blog/og/chatgpt-blood-test-report.png`.

- [ ] **Step 1: Research and verify, recording URLs:**
  - WHO guidance on large AI models in health
  - a national health service page on understanding blood test results and why reference ranges vary by lab
  - one or two peer-reviewed or reputable studies on chatbot accuracy with lab results or medical questions
  - OpenAI's help pages on data controls, chat history and model training, and on temporary chats
- [ ] **Step 2: Write the draft.**
  - Question-led h2 headings, each answered in its first sentence.
  - The story sentence, using only the approved fact.
  - The "not medical advice" line.
  - Five `forParents` rules, one or two `:::prompt` blocks, 3–4 `faq` entries, `relatedReels: chatgpt-confidence-trap`, `hub: ai-safety`, `topic: AI`.
  - Fewer than about 1,100 words.
- [ ] **Step 3:** Generate the share image, build with `BLOG_DRAFTS=1`, and check it visually at 375px and 1300px.
- [ ] **Step 4:** Final review of the branch, including a fact check of the draft against its sources, by a fresh reviewer.
- [ ] **Step 5: Gate.** Show Jay the draft. Publish only on Jay's yes: move the file, commit it with the image, merge, push, and verify it's live.
