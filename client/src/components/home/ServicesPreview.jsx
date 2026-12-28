import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, Skeleton } from '../ui/index.js';

export function ServicesPreview({
  services = [],
  eyebrow = 'Capabilities',
  title = 'What We Craft',
  cta = { label: 'Explore Services', to: '/services' },
  isLoading = false,
}) {
  return (
    <section
      id="services"
      className="border-b border-light-outline-variant py-section-sm sm:py-section-md lg:py-section-lg dark:border-dark-outline-variant"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-gutter-lg px-gutter-lg sm:gap-gutter-xl sm:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
          <div className="flex flex-col gap-2">
            {eyebrow && (
              <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
                {eyebrow}
              </span>
            )}
            <h2 className="font-headline text-[26px] font-medium leading-8 text-light-on-surface sm:text-4xl sm:leading-[44px] dark:text-dark-on-surface">
              {title}
            </h2>
          </div>

          {cta && (
            <Link
              to={cta.to}
              className="inline-flex w-fit items-center gap-2 rounded border border-light-outline px-6 py-2.5 font-label text-sm font-medium text-light-on-surface transition-colors duration-150 hover:border-light-primary hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
            >
              <span>{cta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container"
              >
                <Skeleton className="aspect-video w-full rounded-none" />
                <div className="flex flex-col gap-2 p-gutter-lg">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <EmptyState
            title="No services listed yet"
            description="Active studio services configured in the dashboard will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id ?? service.title}
                className="flex h-full flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container"
              >
                <div className="aspect-video w-full overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high">
                  {service.coverImage && (
                    <img
                      src={service.coverImage.src}
                      alt={service.coverImage.alt ?? service.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-gutter-lg">
                  <h3 className="font-headline text-[22px] font-medium leading-7 text-light-on-surface dark:text-dark-on-surface">
                    {service.title}
                  </h3>
                  <p className="text-pretty font-body text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {service.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
