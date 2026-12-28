import { ArrowLeft, Expand, MapPin, PlayCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ContactCTAStrip } from '../components/home/ContactCTAStrip.jsx';
import { ProjectCard } from '../components/home/ProjectCard.jsx';
import { MediaLightbox } from '../components/public/MediaLightbox.jsx';
import { VideoPlayer } from '../components/public/VideoPlayer.jsx';
import { Badge, Button, EmptyState } from '../components/ui/index.js';
import { sampleHomepageConfig } from '../data/homepageData.js';
import { publishedProjects } from '../data/siteData.js';

export function ProjectDetailsPage({ projects = publishedProjects }) {
  const { slug } = useParams();
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return (
      <section className="mx-auto max-w-[1280px] px-gutter-lg py-section-md sm:px-gutter-xl">
        <EmptyState
          title="Project not found"
          description="This project may have been moved, unpublished, or does not exist."
          action={
            <Button as={Link} to="/portfolio" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Portfolio
            </Button>
          }
        />
      </section>
    );
  }

  const gallery = project.gallery ?? [];
  const videoItems = gallery.filter((item) => item.type === 'video');
  const relatedProjects = projects
    .filter((item) => item.slug !== project.slug)
    .sort((a, b) => (a.categorySlug === project.categorySlug ? -1 : b.categorySlug === project.categorySlug ? 1 : 0))
    .slice(0, 2);

  return (
    <>
      <article className="mx-auto flex max-w-[1280px] flex-col gap-gutter-xl px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md">
        <Link
          to="/portfolio"
          className="inline-flex w-fit items-center gap-2 font-label text-xs font-medium text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        {/* Project Header */}
        <header className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="primary">{project.category}</Badge>
            {project.location && (
              <span className="inline-flex items-center gap-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {project.location}
              </span>
            )}
          </div>

          <h1 className="max-w-3xl text-balance font-display text-3xl font-medium leading-tight text-light-on-surface sm:text-5xl dark:text-dark-on-surface">
            {project.title}
          </h1>

          {project.summary && (
            <p className="max-w-2xl text-pretty font-body text-base leading-relaxed text-light-on-surface-variant sm:text-lg dark:text-dark-on-surface-variant">
              {project.summary}
            </p>
          )}
        </header>

        {/* Cover Image */}
        {project.coverImage && (
          <div className="overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <img
              src={project.coverImage.src}
              alt={project.coverImage.alt ?? project.title}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>
        )}

        {/* Story / Sample Description */}
        {project.description && (
          <div className="max-w-prose">
            <p className="font-body text-base leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {project.description}
            </p>
          </div>
        )}

        {/* Ordered Photo & Video Gallery */}
        <section className="flex flex-col gap-gutter-lg border-t border-light-outline-variant pt-gutter-xl dark:border-dark-outline-variant">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface sm:text-3xl dark:text-dark-on-surface">
              Photography Gallery
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {gallery.length} items — click to enlarge
            </span>
          </div>

          {gallery.length === 0 ? (
            <EmptyState
              title="No gallery media yet"
              description="Approved photos and films for this project will appear here."
            />
          ) : (
            <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2">
              {gallery.map((item, idx) => (
                <button
                  key={item.id ?? idx}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:focus-visible:outline-dark-primary cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={item.media?.src}
                      alt={item.caption ?? item.media?.alt ?? project.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-dark-surface/80 text-dark-on-surface">
                      {item.type === 'video' ? (
                        <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Expand className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                  {item.caption && (
                    <div className="px-4 py-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.caption}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Cinema Reel / Video Player */}
        {videoItems.length > 0 && (
          <section className="flex flex-col gap-gutter-lg border-t border-light-outline-variant pt-gutter-xl dark:border-dark-outline-variant">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface sm:text-3xl dark:text-dark-on-surface">
              Cinema Reel
            </h2>
            <VideoPlayer
              videoUrl={videoItems[0].videoUrl}
              posterImage={videoItems[0].media}
              caption={videoItems[0].caption}
            />
          </section>
        )}

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <section className="flex flex-col gap-gutter-lg border-t border-light-outline-variant pt-gutter-xl dark:border-dark-outline-variant">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface sm:text-3xl dark:text-dark-on-surface">
              Related Projects
            </h2>
            <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
              {relatedProjects.map((item) => (
                <ProjectCard key={item.id} project={item} />
              ))}
            </div>
          </section>
        )}
      </article>

      <ContactCTAStrip
        contact={{
          ...sampleHomepageConfig.contactCta,
          headline: 'Planning a similar celebration?',
        }}
      />

      <MediaLightbox
        items={gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
}
