// Minimal, safe rich-text format for project stories (Markdown subset).
// Supported: ## / ### headings, paragraphs, - bullet lists, 1. numbered lists, > quotes,
// **bold**, *italic* and [text](url). Output is plain data rendered as React elements, never raw HTML.

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i;

export function isSafeLink(url) {
  return SAFE_LINK.test(url.trim());
}

const INLINE = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function parseInline(text) {
  const nodes = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) nodes.push({ type: 'text', value: text.slice(last, match.index) });
    if (match[1] !== undefined) nodes.push({ type: 'bold', value: match[1] });
    else if (match[2] !== undefined) nodes.push({ type: 'italic', value: match[2] });
    else if (isSafeLink(match[4])) nodes.push({ type: 'link', value: match[3], href: match[4].trim() });
    else nodes.push({ type: 'text', value: match[3] });
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push({ type: 'text', value: text.slice(last) });
  return nodes;
}

export function parseRichText(source = '') {
  const blocks = [];
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', lines: paragraph.map(parseInline) });
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    const quote = /^>\s?(.+)$/.exec(line);

    if (!line.trim()) {
      flushParagraph();
      flushList();
    } else if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'heading', level: heading[1].length, children: parseInline(heading[2]) });
    } else if (bullet || numbered) {
      flushParagraph();
      const kind = bullet ? 'ul' : 'ol';
      if (!list || list.kind !== kind) {
        flushList();
        list = { type: 'list', kind, items: [] };
      }
      list.items.push(parseInline((bullet || numbered)[1]));
    } else if (quote) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'quote', children: parseInline(quote[1]) });
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}
