import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutPreview({ about }) {
  if (!about) return null;

  const { eyebrow, headline, description, sampleNote, image, cta } = about;

  return (
    <section
      id="about"
      className="border-b border-light-outline-variant py-section-sm sm:py-section-md lg:py-section-lg dark:border-dark-outline-variant"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-gutter-lg px-gutter-lg sm:px-gutter-xl lg:grid-cols-12 lg:gap-gutter-xl">
        <div className="lg:col-span-5">
          <div className="aspect-[3/4] overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
            {image && (
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md lg:col-span-7 lg:gap-gutter-lg lg:pl-gutter-xl">
          {eyebrow && (
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              {eyebrow}
            </span>
          )}

          <h2 className="text-balance font-display text-[28px] font-medium leading-[34px] text-light-on-surface sm:text-4xl sm:leading-[44px] lg:text-5xl lg:leading-[54px] lg:tracking-[-0.5px] dark:text-dark-on-surface">
            {headline}
          </h2>

          {description && (
            <p className="max-w-prose text-pretty font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
              {description}
            </p>
          )}

          {sampleNote && (
            <p className="max-w-prose border-l border-light-outline-variant pl-3 font-body text-xs italic text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              {sampleNote}
            </p>
          )}

          {cta && (
            <div className="pt-gutter-xs">
              <Link
                to={cta.to}
                className="inline-flex items-center justify-center gap-2 rounded border border-light-outline px-6 py-3 font-label text-sm font-medium text-light-on-surface transition-colors duration-150 hover:border-light-primary hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
              >
                <span>{cta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
