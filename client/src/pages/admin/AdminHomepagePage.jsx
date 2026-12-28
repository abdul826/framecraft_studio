import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { Badge, Button, ErrorBanner, Input, Skeleton, Textarea } from '../../components/ui/index.js';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import { useGetAdminProjectsQuery } from '../../store/api/projectApi.js';
import { useGetAdminSiteQuery, useUpdateSiteMutation } from '../../store/api/siteApi.js';

const MAX_FEATURED = 4;

function HomepageForm({ site }) {
  const [updateSite, { isLoading: isSaving }] = useUpdateSiteMutation();
  const publishedQuery = useGetAdminProjectsQuery({ status: 'published', limit: 100 });
  const publishedProjects = publishedQuery.data?.items ?? [];

  const [heroMode, setHeroMode] = useState(site.hero.mode ?? 'slideshow');
  const [headline, setHeadline] = useState(site.hero.headline ?? '');
  const [subtitle, setSubtitle] = useState(site.hero.subtitle ?? '');
  const [primaryLabel, setPrimaryLabel] = useState(site.hero.ctaPrimary?.label ?? '');
  const [primaryTo, setPrimaryTo] = useState(site.hero.ctaPrimary?.to ?? '');
  const [secondaryLabel, setSecondaryLabel] = useState(site.hero.ctaSecondary?.label ?? '');
  const [secondaryTo, setSecondaryTo] = useState(site.hero.ctaSecondary?.to ?? '');
  const [video, setVideo] = useState(mediaToUi(site.hero.video));
  const [poster, setPoster] = useState(mediaToUi(site.hero.poster));
  const [slides, setSlides] = useState((site.hero.slides ?? []).map(mediaToUi));
  const [featuredIds, setFeaturedIds] = useState(site.featuredProjectIds ?? []);
  const [pickerTarget, setPickerTarget] = useState(null); // 'video' | 'poster' | 'slide' | null
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState(null);

  const toggleFeatured = (id) => {
    setFeaturedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_FEATURED) return prev;
      return [...prev, id];
    });
  };

  const moveSlide = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    setFieldErrors({});
    setFormError('');
    try {
      await updateSite({
        hero: {
          mode: heroMode,
          headline,
          subtitle,
          videoMediaId: video?.id ?? null,
          posterMediaId: poster?.id ?? null,
          slideshowMediaIds: slides.map((s) => s.id),
          ctaPrimary: { label: primaryLabel, to: primaryTo },
          ctaSecondary: { label: secondaryLabel, to: secondaryTo },
        },
        featuredProjectIds: featuredIds,
      }).unwrap();
      setToast(makeToast('success', 'Homepage updated', 'Changes are live on the public site.'));
    } catch (err) {
      setFieldErrors(getApiFieldErrors(err));
      setFormError(getApiErrorMessage(err, 'Could not save homepage settings.'));
    }
  };

  const previewImg = heroMode === 'video' ? poster : slides[0] ?? poster;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {formError && <ErrorBanner title="Could not save" message={formError} onDismiss={() => setFormError('')} />}

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          {/* Hero Mode */}
          <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Hero Presentation Mode
            </h2>
            <div className="flex flex-wrap gap-2">
              <Button variant={heroMode === 'video' ? 'primary' : 'secondary'} size="sm" onClick={() => setHeroMode('video')}>
                Video Mode
              </Button>
              <Button variant={heroMode === 'slideshow' ? 'primary' : 'secondary'} size="sm" onClick={() => setHeroMode('slideshow')}>
                Slideshow Mode
              </Button>
            </div>

            {heroMode === 'video' ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  {video && (
                    <img src={mediaThumb(video)} alt="" className="h-16 w-28 rounded-sm object-cover" />
                  )}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {video ? 'Background video selected' : 'No background video selected'}
                    </span>
                    <div className="flex gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setPickerTarget('video')}>
                        {video ? 'Change Video' : 'Select Video'}
                      </Button>
                      {video && (
                        <Button variant="ghost" size="sm" onClick={() => setVideo(null)}>
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {poster && <img src={mediaThumb(poster)} alt={poster.alt} className="h-16 w-28 rounded-sm object-cover" />}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Fallback poster for mobile and reduced-motion visitors
                    </span>
                    <Button variant="secondary" size="sm" onClick={() => setPickerTarget('poster')}>
                      {poster ? 'Change Poster' : 'Select Poster'}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Ordered slideshow images ({slides.length})
                  </span>
                  <Button variant="secondary" size="sm" onClick={() => setPickerTarget('slide')}>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Slide
                  </Button>
                </div>
                {slides.length === 0 && (
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No slides yet — the homepage shows a branded static hero until you add images.
                  </p>
                )}
                <ul className="flex flex-col gap-2">
                  {slides.map((slide, idx) => (
                    <li
                      key={`${slide.id}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded border border-light-outline-variant bg-light-surface p-2 dark:border-dark-outline-variant dark:bg-dark-surface"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img src={mediaThumb(slide)} alt="" className="h-10 w-16 shrink-0 rounded-sm object-cover" />
                        <span className="truncate text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Slide {idx + 1}
                          {slide.alt ? ` — ${slide.alt}` : ''}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <Button variant="ghost" size="icon" aria-label="Move slide up" disabled={idx === 0} onClick={() => moveSlide(idx, -1)}>
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Move slide down" disabled={idx === slides.length - 1} onClick={() => moveSlide(idx, 1)}>
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Remove slide" onClick={() => setSlides((prev) => prev.filter((_, i) => i !== idx))}>
                          <Trash2 className="h-3.5 w-3.5 text-error" aria-hidden="true" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Headline & Actions */}
          <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Hero Headline &amp; Actions
            </h2>
            <Input label="Hero Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} error={fieldErrors['hero.headline']} />
            <Textarea label="Subtitle" rows={3} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} error={fieldErrors['hero.subtitle']} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Primary CTA Label" value={primaryLabel} onChange={(e) => setPrimaryLabel(e.target.value)} error={fieldErrors['hero.ctaPrimary.label']} />
              <Input label="Primary CTA Destination" value={primaryTo} onChange={(e) => setPrimaryTo(e.target.value)} error={fieldErrors['hero.ctaPrimary.to']} hint="e.g. /portfolio" />
              <Input label="Secondary CTA Label" value={secondaryLabel} onChange={(e) => setSecondaryLabel(e.target.value)} error={fieldErrors['hero.ctaSecondary.label']} />
              <Input label="Secondary CTA Destination" value={secondaryTo} onChange={(e) => setSecondaryTo(e.target.value)} error={fieldErrors['hero.ctaSecondary.to']} hint="e.g. /contact" />
            </div>
          </section>

          {/* Featured Projects */}
          <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
                Featured Projects (up to {MAX_FEATURED})
              </h2>
              <Badge variant="outline">
                {featuredIds.length}/{MAX_FEATURED} selected
              </Badge>
            </div>
            {publishedQuery.isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : publishedProjects.length === 0 ? (
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Publish a project first to feature it on the homepage.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {publishedProjects.map((proj) => {
                  const checked = featuredIds.includes(proj.id);
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleFeatured(proj.id)}
                      className={`flex cursor-pointer items-center gap-2.5 rounded border p-2.5 text-left transition-colors ${
                        checked
                          ? 'border-light-primary bg-light-primary-container/25 dark:border-dark-primary dark:bg-dark-primary-container/25'
                          : 'border-light-outline-variant bg-light-surface dark:border-dark-outline-variant dark:bg-dark-surface'
                      }`}
                    >
                      {proj.coverImage && (
                        <img src={proj.coverImage.thumbnailUrl || proj.coverImage.url} alt="" className="h-9 w-12 shrink-0 rounded-sm object-cover" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-light-on-surface dark:text-dark-on-surface">{proj.title}</p>
                        <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{proj.category?.name}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
            <Button className="w-fit" onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving…' : 'Save Changes'}
            </Button>
          </section>
        </div>

        {/* Live Preview */}
        <aside className="lg:col-span-5">
          <div className="sticky top-6 flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                Homepage Preview
              </span>
              <Badge variant="primary">{heroMode === 'video' ? 'Video' : 'Slideshow'}</Badge>
            </div>

            <div className="relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-sm bg-dark-surface p-5">
              {previewImg && <img src={mediaThumb(previewImg)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/75 to-dark-surface/25" />
              <div className="relative z-10 flex flex-col gap-2">
                <h3 className="font-headline text-2xl font-medium text-dark-on-surface">{headline || 'Your headline'}</h3>
                <p className="line-clamp-2 text-xs text-dark-on-surface/80">{subtitle}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {primaryLabel && (
                    <span className="rounded bg-dark-primary px-3 py-1 text-[11px] font-medium text-dark-on-primary">{primaryLabel}</span>
                  )}
                  {secondaryLabel && (
                    <span className="rounded border border-dark-on-surface/40 px-3 py-1 text-[11px] font-medium text-dark-on-surface">{secondaryLabel}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <MediaPicker
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        type={pickerTarget === 'video' ? 'video' : 'image'}
        title={pickerTarget === 'video' ? 'Select Hero Video' : pickerTarget === 'poster' ? 'Select Fallback Poster' : 'Add Slide'}
        onSelect={(media) => {
          if (pickerTarget === 'video') setVideo(media);
          else if (pickerTarget === 'poster') setPoster(media);
          else if (pickerTarget === 'slide') setSlides((prev) => [...prev, media]);
        }}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export function AdminHomepagePage() {
  const { data, isLoading, isError, error, refetch } = useGetAdminSiteQuery();

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (isError) return <ErrorBanner title="Could not load homepage settings" message={getApiErrorMessage(error)} onRetry={refetch} />;
  return <HomepageForm site={data} />;
}
