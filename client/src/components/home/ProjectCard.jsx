import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ProjectCard({ project }) {
  if (!project) return null;

  const { slug, title, category, location, coverImage } = project;
  const href = slug ? `/portfolio/${slug}` : '/portfolio';

  return (
    <Link
      to={href}
      className="group flex h-full flex-col overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container transition-colors duration-150 hover:border-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:hover:border-dark-primary dark:focus-visible:outline-dark-primary"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high">
        {coverImage && (
          <img
            src={coverImage.src}
            alt={coverImage.alt ?? title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-gutter-sm p-gutter-md sm:p-gutter-lg">
        <div className="flex flex-col gap-1">
          {category && (
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              {category}
            </span>
          )}
          <h3 className="font-headline text-[22px] font-medium leading-7 text-light-on-surface dark:text-dark-on-surface">
            {title}
          </h3>
          {location && (
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {location}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-gutter-sm font-label text-sm font-medium text-light-primary dark:text-dark-primary">
          <span>View Project</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}
