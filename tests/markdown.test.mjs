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
