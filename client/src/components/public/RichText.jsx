import { parseRichText } from '../../lib/richText.js';

function Inline({ nodes }) {
  return nodes.map((node, index) => {
    if (node.type === 'bold') return <strong key={index}>{node.value}</strong>;
    if (node.type === 'italic') return <em key={index}>{node.value}</em>;
    if (node.type === 'link') {
      const external = /^https?:/i.test(node.href);
      return (
        <a
          key={index}
          href={node.href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="text-light-primary underline underline-offset-2 dark:text-dark-primary"
        >
          {node.value}
        </a>
      );
    }
    return node.value;
  });
}

// Renders the safe Markdown subset from lib/richText.js as React elements.
export function RichText({ text, className = '' }) {
  const blocks = parseRichText(text);
  if (blocks.length === 0) return null;

  return (
    <div
      className={`flex flex-col gap-4 font-body text-base leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant ${className}`}
    >
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          const Tag = block.level === 2 ? 'h3' : 'h4';
          return (
            <Tag key={index} className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              <Inline nodes={block.children} />
            </Tag>
          );
        }
        if (block.type === 'list') {
          const Tag = block.kind === 'ul' ? 'ul' : 'ol';
          return (
            <Tag key={index} className={`${block.kind === 'ul' ? 'list-disc' : 'list-decimal'} flex flex-col gap-1 pl-6`}>
              {block.items.map((item, i) => (
                <li key={i}>
                  <Inline nodes={item} />
                </li>
              ))}
            </Tag>
          );
        }
        if (block.type === 'quote') {
          return (
            <blockquote key={index} className="border-l-2 border-light-primary pl-4 italic dark:border-dark-primary">
              <Inline nodes={block.children} />
            </blockquote>
          );
        }
        return (
          <p key={index}>
            {block.lines.map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                <Inline nodes={line} />
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
