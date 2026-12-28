import { Camera, PlayCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CategoryFilterBar } from '../components/public/CategoryFilterBar.jsx';
import { Button, EmptyState, ErrorBanner, Skeleton } from '../components/ui/index.js';
import { projectToCard } from '../lib/adapters.js';
import { useSeo } from '../lib/useSeo.js';
import { getApiErrorMessage } from '../store/api/baseApi.js';
import { useGetCategoriesQuery } from '../store/api/categoryApi.js';
import { useGetProjectsQuery } from '../store/api/projectApi.js';

const PAGE_SIZE = 9;

export function PortfolioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const [page, setPage] = useState(1);
  const [loaded, setLoaded] = useState([]);

  useSeo({
    title: 'Portfolio — FrameCraft Studio',
    description: 'Published photography and film projects across weddings, events, portraits, automobiles and commercial work.',
  });

  const categoriesQuery = useGetCategoriesQuery();
  const categories = useMemo(
    () => (categoriesQuery.data ?? []).filter((c) => c.projectCount > 0),
    [categoriesQuery.data],
  );

  const projectsQuery = useGetProjectsQuery({
    page,
    limit: PAGE_SIZE,
    ...(activeCategory !== 'all' ? { category: activeCategory } : {}),
  });
  const { currentData, isFetching, error, refetch } = projectsQuery;
  const isLoading = !currentData && isFetching && loaded.length === 0;
  const total = currentData?.pagination?.total ?? loaded.length;

  useEffect(() => {
    if (!currentData) return;
    setLoaded((prev) => {
      if (page === 1) return currentData.items;
      const known = new Set(prev.map((item) => item.id));
      return [...prev, ...currentData.items.filter((item) => !known.has(item.id))];
    });
  }, [currentData, page]);

  const filterOptions = useMemo(
    () => [{ slug: 'all', name: 'All' }, ...categories.map((c) => ({ slug: c.slug, name: c.name }))],
    [categories],
  );

  const visibleProjects = useMemo(() => loaded.map(projectToCard), [loaded]);
  const hasMore = loaded.length < total;

  const handleCategoryChange = (slug) => {
    setPage(1);
    setLoaded([]);
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: slug }, { replace: true });
    }
  };

  return (
    <section className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
      {/* Editorial Header */}
      <header className="flex flex-col gap-gutter-md border-b border-light-outline-variant pb-gutter-xl dark:border-dark-outline-variant">
        <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
          Portfolio Archive
        </span>
        <h1 className="max-w-3xl text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl lg:text-[56px] lg:leading-[62px] dark:text-dark-on-surface">
          Selected Photography &amp; Films
        </h1>
        <p className="max-w-2xl text-pretty font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
          Explore published commissions across weddings, pre-weddings, cinematography, portraits, automobiles, and commercial storytelling.
        </p>

        <CategoryFilterBar
          categories={filterOptions}
          activeCategory={activeCategory}
          onSelect={handleCategoryChange}
          ariaLabel="Filter portfolio by category"
          className="pt-2"
        />
      </header>

      {/* Error State */}
      {error && (
        <ErrorBanner
          title="Could not load portfolio projects"
          message={getApiErrorMessage(error)}
          onRetry={refetch}
        />
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="columns-1 gap-gutter-lg sm:columns-2 lg:columns-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="mb-gutter-lg break-inside-avoid">
              <Skeleton className={idx % 3 === 1 ? 'aspect-[3/4] w-full' : 'aspect-[4/3] w-full'} />
              <Skeleton className="mt-3 h-4 w-24" />
              <Skeleton className="mt-2 h-6 w-2/3" />
            </div>
          ))}
        </div>
      ) : visibleProjects.length === 0 ? (
        <EmptyState
          title="No projects in this category yet"
          description="Try selecting another category or view all published work."
          action={
            activeCategory !== 'all' && (
              <Button variant="secondary" onClick={() => handleCategoryChange('all')}>
                Show All Projects
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Responsive Masonry-Style Portfolio Grid */}
          <div className="columns-1 gap-gutter-lg sm:columns-2 lg:columns-3">
            {visibleProjects.map((project) => {
              const isVideo = project.mediaType === 'video';
              const aspectClass =
                project.aspect === 'portrait'
                  ? 'aspect-[3/4]'
                  : project.aspect === 'video'
                    ? 'aspect-video'
                    : 'aspect-[4/3]';

              return (
                <article
                  key={project.id}
                  className="mb-gutter-lg break-inside-avoid overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container transition-colors duration-150 hover:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:hover:border-dark-primary"
                >
                  <Link
                    to={`/portfolio/${project.slug}`}
                    className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
                  >
                    <div className={`relative w-full overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high ${aspectClass}`}>
                      {project.coverImage && (
                        <img
                          src={project.coverImage.src}
                          alt={project.coverImage.alt ?? project.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                        />
                      )}
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-dark-surface/85 px-2.5 py-1 font-label text-xs font-medium text-dark-on-surface">
                        {isVideo ? (
                          <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{isVideo ? 'Film' : 'Photo'}</span>
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 p-gutter-md sm:p-gutter-lg">
                      <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
                        {project.category}
                      </span>
                      <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
                        {project.title}
                      </h2>
                      {project.location && (
                        <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {project.location}
                        </p>
                      )}
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>

          {/* Load More Pagination UI */}
          <div className="flex flex-col items-center gap-3 pt-4">
            <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Showing {visibleProjects.length} of {total} projects
            </p>
            {hasMore && (
              <Button
                variant="outline"
                disabled={isFetching}
                onClick={() => setPage((prev) => prev + 1)}
              >
                {isFetching ? 'Loading…' : 'Load More Projects'}
              </Button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
