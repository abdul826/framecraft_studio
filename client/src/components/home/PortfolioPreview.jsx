import { ArrowRight, Camera, PlayCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, Skeleton } from '../ui/index.js';

export function PortfolioPreview({
  categories = ['All'],
  items = [],
  eyebrow = 'Archive',
  title = 'Recent Visuals',
  cta = { label: 'View All Projects', to: '/portfolio' },
  isLoading = false,
}) {
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? 'All');

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return items;
    return items.filter(
      (item) => item.category?.toLowerCase() === activeCategory.toLowerCase(),
    );
  }, [activeCategory, items]);

  return (
    <section
      id="portfolio"
      className="border-b border-light-outline-variant py-section-sm sm:py-section-md lg:py-section-lg dark:border-dark-outline-variant"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-gutter-lg px-gutter-lg sm:gap-gutter-xl sm:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-end">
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

          {categories.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Portfolio Preview Categories"
            >
              {categories.map((category) => {
                const isActive = category === activeCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 font-label text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                        : 'border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface dark:border-dark-outline-variant dark:text-dark-on-surface-variant dark:hover:border-dark-primary dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="aspect-[4/3] w-full rounded-sm" />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <EmptyState
            title={`No visuals in ${activeCategory}`}
            description="Select another category or explore the full portfolio archive."
          />
        ) : (
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => {
              const isVideo = item.mediaType === 'video';
              const target = item.slug ? `/portfolio/${item.slug}` : '/portfolio';
              return (
                <Link
                  key={item.id}
                  to={target}
                  className="group relative aspect-[4/3] overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:focus-visible:outline-dark-primary"
                >
                  {item.image && (
                    <img
                      src={item.image.src}
                      alt={item.image.alt ?? item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-surface/80 via-transparent to-transparent opacity-80 transition-opacity duration-150 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-dark-surface/85 px-2.5 py-1 font-label text-xs font-medium text-dark-on-surface">
                    {isVideo ? (
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isVideo ? 'Film' : 'Photo'}</span>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-label text-[11px] uppercase tracking-widest text-dark-primary">
                      {item.category}
                    </p>
                    <p className="mt-0.5 font-headline text-lg font-medium text-dark-on-surface">
                      {item.title}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {cta && (
          <div className="flex justify-center pt-gutter-xs">
            <Link
              to={cta.to}
              className="inline-flex items-center gap-2 rounded border border-light-outline px-8 py-3 font-label text-sm font-medium text-light-on-surface transition-colors duration-150 hover:border-light-primary hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
            >
              <span>{cta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
