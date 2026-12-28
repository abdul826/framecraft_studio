import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ServiceCard({ service }) {
  if (!service) return null;

  const { name, summary, coverImage, relatedCategorySlug } = service;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container transition-colors duration-150 hover:border-light-primary/60 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:hover:border-dark-primary/60">
      <div className="aspect-[16/10] w-full overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high">
        {coverImage && (
          <img
            src={coverImage.src}
            alt={coverImage.alt ?? name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-gutter-lg">
        <div className="flex flex-col gap-2">
          <h2 className="font-headline text-[22px] font-medium leading-7 text-light-on-surface dark:text-dark-on-surface">
            {name}
          </h2>
          {summary && (
            <p className="text-pretty font-body text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {summary}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-4 dark:border-dark-outline-variant">
          {relatedCategorySlug ? (
            <Link
              to={`/portfolio?category=${encodeURIComponent(relatedCategorySlug)}`}
              className="inline-flex items-center gap-1.5 font-label text-xs font-medium text-light-primary hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:text-dark-primary dark:focus-visible:outline-dark-primary"
            >
              <span>View Related Work</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
          <Link
            to="/contact"
            className="font-label text-xs font-medium text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface"
          >
            Inquire
          </Link>
        </div>
      </div>
    </article>
  );
}
