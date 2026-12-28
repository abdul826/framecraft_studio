import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isSafeLink, parseInline, parseRichText } from '../src/lib/richText.js';

describe('rich text parser', () => {
  it('parses paragraphs, headings, lists and quotes', () => {
    const blocks = parseRichText('## Title\n\nFirst line\nsecond line\n\n- a\n- b\n\n1. one\n2. two\n\n> quoted');
    assert.deepEqual(
      blocks.map((b) => b.type + (b.kind ? `:${b.kind}` : '')),
      ['heading', 'paragraph', 'list:ul', 'list:ol', 'quote'],
    );
    assert.equal(blocks[1].lines.length, 2);
    assert.equal(blocks[2].items.length, 2);
  });

  it('parses bold, italic and links inline', () => {
    const nodes = parseInline('a **b** and *c* and [d](https://example.com)');
    assert.deepEqual(
      nodes.map((n) => n.type),
      ['text', 'bold', 'text', 'italic', 'text', 'link'],
    );
    assert.equal(nodes[5].href, 'https://example.com');
  });

  it('never produces links for unsafe schemes', () => {
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'JaVaScRiPt:alert(1)', '//evil.com']) {
      assert.equal(isSafeLink(bad), false, bad);
      const nodes = parseInline(`[click](${bad})`);
      assert.equal(nodes.some((n) => n.type === 'link'), false, bad);
    }
    assert.equal(isSafeLink('https://ok.example'), true);
    assert.equal(isSafeLink('/portfolio'), true);
    assert.equal(isSafeLink('tel:+919876543210'), true);
  });

  it('keeps raw HTML as inert text', () => {
    const [block] = parseRichText('<img src=x onerror=alert(1)> <script>alert(1)</script>');
    assert.equal(block.type, 'paragraph');
    assert.equal(block.lines[0][0].type, 'text');
    assert.ok(block.lines[0][0].value.includes('<script>'));
  });

  it('handles empty input', () => {
    assert.deepEqual(parseRichText(''), []);
    assert.deepEqual(parseRichText(undefined), []);
  });
});
