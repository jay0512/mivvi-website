import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../src/markdown.mjs';

const html = (s) => renderMarkdown(s).html;

test('h2 gets an id and is listed in headings', () => {
  const r = renderMarkdown('## Can scammers copy a voice?');
  assert.equal(r.html, '<h2 id="can-scammers-copy-a-voice">Can scammers copy a voice?</h2>');
  assert.equal(r.headings[0].id, 'can-scammers-copy-a-voice');
  assert.equal(r.headings[0].text, 'Can scammers copy a voice?');
});
test('h3 gets an id', () => assert.equal(html('### Sub'), '<h3 id="sub">Sub</h3>'));
test('paragraphs split on blank lines, single newline is a space', () => {
  assert.equal(html('one\ntwo\n\nthree'), '<p>one two</p>\n<p>three</p>');
});
test('bold and italic', () => assert.equal(html('**b** and *i*'), '<p><strong>b</strong> and <em>i</em></p>'));
test('external link gets rel noopener, internal does not', () => {
  assert.equal(html('[CERT-In](https://cert-in.org.in)'), '<p><a href="https://cert-in.org.in" rel="noopener">CERT-In</a></p>');
  assert.equal(html('[x](/blog/a/)'), '<p><a href="/blog/a/">x</a></p>');
});
test('unordered and ordered lists', () => {
  assert.equal(html('- a\n- b'), '<ul><li>a</li><li>b</li></ul>');
  assert.equal(html('1. a\n2. b'), '<ol><li>a</li><li>b</li></ol>');
});
test('blockquote', () => assert.equal(html('> quote'), '<blockquote><p>quote</p></blockquote>'));
test('tip and warning callouts', () => {
  assert.equal(html(':::tip\nText\n:::'), '<aside class="callout callout-tip"><p>Text</p></aside>');
  assert.equal(html(':::warning\nCareful\n:::'), '<aside class="callout callout-warning"><p>Careful</p></aside>');
});
test('raw html is escaped', () => {
  const out = html('<script>x</script>');
  assert.ok(out.includes('&lt;script&gt;'));
  assert.ok(!out.includes('<script>'));
});
test('javascript: links become plain text', () => {
  const out = html('[x](javascript:alert(1))');
  assert.ok(!out.includes('href="javascript:'));
  assert.ok(out.includes('x'));
});
test('duplicate h2 text gets unique ids', () => {
  const r = renderMarkdown('## Same\n\n## Same');
  assert.deepEqual(r.headings.map(h => h.id), ['same', 'same-2']);
});
test('apostrophes and ampersands in headings make clean ids', () => {
  assert.equal(renderMarkdown("## Mum & Dad's phone").headings[0].id, 'mum-dads-phone');
});
test('prompt block renders figure with pre and button', () => {
  const out = html(':::prompt\nExplain <b>this</b>\n:::');
  assert.ok(out.includes('<pre id="prompt-1">Explain &lt;b&gt;this&lt;/b&gt;</pre>'));
  assert.ok(out.includes('data-copy-prompt="prompt-1"'));
  assert.ok(out.startsWith('<figure class="prompt">'));
});
test('prompt keeps blank lines', () => {
  const m = html(':::prompt\na\n\nb\n:::').match(/<pre id="prompt-1">([\s\S]*?)<\/pre>/);
  assert.equal(m[1], 'a\n\nb');
});
test('two prompts get unique ids', () => {
  const out = html(':::prompt\none\n:::\n\n:::prompt\ntwo\n:::');
  assert.ok(out.includes('id="prompt-1"') && out.includes('id="prompt-2"'));
});
test('stat block renders a number panel', () => {
  const { html } = renderMarkdown(':::stat 70%\nCharge it first.\n:::');
  assert.ok(html.includes('<aside class="stat"><p class="stat-num">70%</p><p>Charge it first.</p></aside>'), html);
  assert.ok(!renderMarkdown(':::stat\nNo number.\n:::').html.includes('class="stat"'));
});
test('a ## inside a tip or quote is not a section heading', () => {
  const r = renderMarkdown(':::tip\n## Inside tip\nText.\n:::\n\n> ## Quoted\n\n## Real');
  assert.deepEqual(r.headings.map(h => h.id), ['real']);
  assert.equal((r.html.match(/<h2 /g) || []).length, 1, r.html);
});

test('heading text for the step bar drops Markdown marks', () => {
  const r = renderMarkdown('## Use **two** [steps](https://example.com) & more');
  assert.equal(r.headings[0].text, 'Use two steps & more');
  assert.equal(r.headings[0].id, 'use-two-steps-more');
});
