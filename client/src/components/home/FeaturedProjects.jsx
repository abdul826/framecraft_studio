import { EmptyState, Skeleton } from '../ui/index.js';
import { ProjectCard } from './ProjectCard.jsx';

export function FeaturedProjects({
  projects = [],
  eyebrow = 'Selected Works',
  title = 'Featured Projects',
  description = 'Curated commissions across weddings, automotive, portraiture, and commercial campaigns.',
  isLoading = false,
}) {
  return (
    <section className="border-b border-light-outline-variant bg-light-surface-container/40 py-section-sm sm:py-section-md lg:py-section-lg dark:border-dark-outline-variant dark:bg-dark-surface-container/40">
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
          {description && (
            <p className="max-w-md font-body text-sm leading-relaxed text-light-on-surface-variant sm:text-base dark:text-dark-on-surface-variant">
              {description}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 md:gap-gutter-xl">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="flex flex-col gap-2 p-gutter-lg">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            title="No featured projects yet"
            description="Featured work selected in the studio dashboard will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 md:gap-gutter-xl">
            {projects.map((project) => (
              <ProjectCard key={project.id ?? project.slug} project={project} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
