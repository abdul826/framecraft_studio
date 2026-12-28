import { Bold, Heading2, Italic, Link2, List, ListOrdered, Quote } from 'lucide-react';
import { useRef, useState } from 'react';
import { RichText } from '../public/RichText.jsx';
import { Button, Textarea } from '../ui/index.js';

const TOOLS = [
  { key: 'bold', label: 'Bold', icon: Bold, wrap: ['**', '**'], placeholder: 'bold text' },
  { key: 'italic', label: 'Italic', icon: Italic, wrap: ['*', '*'], placeholder: 'italic text' },
  { key: 'heading', label: 'Heading', icon: Heading2, prefix: '## ', placeholder: 'Heading' },
  { key: 'ul', label: 'Bulleted list', icon: List, prefix: '- ', placeholder: 'List item' },
  { key: 'ol', label: 'Numbered list', icon: ListOrdered, prefix: '1. ', placeholder: 'List item' },
  { key: 'quote', label: 'Quote', icon: Quote, prefix: '> ', placeholder: 'Quote' },
  { key: 'link', label: 'Link', icon: Link2 },
];

// Textarea with a formatting toolbar and live preview. The stored value is the safe Markdown subset.
export function RichTextEditor({ label, value, onChange, error, maxLength = 5000, rows = 8 }) {
  const ref = useRef(null);
  const [preview, setPreview] = useState(false);

  const apply = (tool) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    let insert;

    if (tool.key === 'link') {
      const url = window.prompt('Link address (https://…, mailto: or tel:)', 'https://');
      if (!url) return;
      insert = `[${selected || 'link text'}](${url.trim()})`;
    } else if (tool.wrap) {
      insert = `${tool.wrap[0]}${selected || tool.placeholder}${tool.wrap[1]}`;
    } else {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const next = `${value.slice(0, lineStart)}${tool.prefix}${value.slice(lineStart)}`;
      onChange(next.slice(0, maxLength));
      return;
    }

    onChange(`${value.slice(0, start)}${insert}${value.slice(end)}`.slice(0, maxLength));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start, start + insert.length);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-label text-xs font-medium tracking-wide text-light-on-surface dark:text-dark-on-surface">
          {label}
        </span>
        <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Formatting">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Button
                key={tool.key}
                variant="ghost"
                size="icon"
                aria-label={tool.label}
                title={tool.label}
                disabled={preview}
                onClick={() => apply(tool)}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </Button>
            );
          })}
          <Button variant="secondary" size="sm" aria-pressed={preview} onClick={() => setPreview((p) => !p)}>
            {preview ? 'Edit' : 'Preview'}
          </Button>
        </div>
      </div>

      {preview ? (
        <div className="min-h-[8rem] rounded border border-light-outline-variant bg-light-surface p-4 dark:border-dark-outline-variant dark:bg-dark-surface">
          {value.trim() ? (
            <RichText text={value} />
          ) : (
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <Textarea
          ref={ref}
          aria-label={label}
          rows={rows}
          value={value}
          maxLength={maxLength}
          error={error}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Story context, lighting notes, or deliverables…"
          hint={`Supports **bold**, *italic*, ## headings, - lists and [links](https://…). ${value.length}/${maxLength}`}
        />
      )}
    </div>
  );
}
