import { Input, Textarea } from '../ui/index.js';

export function SeoFieldsPanel({
  seoTitle = '',
  seoDescription = '',
  onChangeTitle,
  onChangeDescription,
  fallbackTitle = 'FrameCraft Studio',
  fallbackDescription = 'Photography, videography, cinematography & creative editing in Indore and Bhopal.',
}) {
  return (
    <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
      <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
        SEO Metadata
      </h2>

      <Input
        label="SEO Title"
        value={seoTitle}
        onChange={(e) => onChangeTitle?.(e.target.value)}
        placeholder={fallbackTitle}
        hint={`${seoTitle.length}/60 recommended characters`}
      />

      <Textarea
        label="SEO Description"
        rows={3}
        value={seoDescription}
        onChange={(e) => onChangeDescription?.(e.target.value)}
        placeholder={fallbackDescription}
        hint={`${seoDescription.length}/160 recommended characters`}
      />

      <div className="rounded border border-light-outline-variant bg-light-surface p-3.5 dark:border-dark-outline-variant dark:bg-dark-surface">
        <p className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Search Preview
        </p>
        <p className="mt-1.5 truncate font-body text-sm font-medium text-light-primary dark:text-dark-primary">
          {seoTitle || fallbackTitle}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {seoDescription || fallbackDescription}
        </p>
      </div>
    </section>
  );
}
