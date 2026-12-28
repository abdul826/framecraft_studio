import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { Badge, Button, Input, Textarea, Toast } from '../../components/ui/index.js';
import { sampleHomepageConfig } from '../../data/homepageData.js';
import { publishedProjects } from '../../data/siteData.js';

export function AdminHomepagePage() {
  const [heroMode, setHeroMode] = useState(sampleHomepageConfig.hero.mode);
  const [headline, setHeadline] = useState(sampleHomepageConfig.hero.headline);
  const [subtitle, setSubtitle] = useState(sampleHomepageConfig.hero.subtitle);
  const [primaryCtaLabel, setPrimaryCtaLabel] = useState(sampleHomepageConfig.hero.primaryCta.label);
  const [secondaryCtaLabel, setSecondaryCtaLabel] = useState(sampleHomepageConfig.hero.secondaryCta.label);
  const [posterImage, setPosterImage] = useState(sampleHomepageConfig.hero.posterImage);
  const [slides, setSlides] = useState(sampleHomepageConfig.hero.slides);
  const [featuredIds, setFeaturedIds] = useState(['proj-1', 'proj-3', 'proj-2', 'proj-6']);
  const [pickerTarget, setPickerTarget] = useState(null); // 'poster' | 'slide' | null
  const [toast, setToast] = useState(null);

  const toggleFeatured = (id) => {
    setFeaturedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return prev;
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

  const previewImg = heroMode === 'video' ? posterImage : slides[0] ?? posterImage;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice />

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        {/* Controls */}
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
              <div className="flex flex-col gap-3">
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Background video selection connects to the Media Library after backend integration. Select a fallback poster image for mobile and reduced-motion visitors.
                </p>
                <div className="flex items-center gap-3">
                  {posterImage && (
                    <img src={posterImage.src} alt={posterImage.alt} className="h-16 w-28 rounded-sm object-cover" />
                  )}
                  <Button variant="secondary" size="sm" onClick={() => setPickerTarget('poster')}>
                    Select Fallback Poster
                  </Button>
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
                <ul className="flex flex-col gap-2">
                  {slides.map((slide, idx) => (
                    <li
                      key={`${slide.id}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded border border-light-outline-variant bg-light-surface p-2 dark:border-dark-outline-variant dark:bg-dark-surface"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img src={slide.src} alt="" className="h-10 w-16 shrink-0 rounded-sm object-cover" />
                        <span className="truncate font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {slide.filename}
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
            <Input label="Hero Headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
            <Textarea label="Subtitle" rows={3} value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input label="Primary CTA Label" value={primaryCtaLabel} onChange={(e) => setPrimaryCtaLabel(e.target.value)} />
              <Input label="Secondary CTA Label" value={secondaryCtaLabel} onChange={(e) => setSecondaryCtaLabel(e.target.value)} />
            </div>
          </section>

          {/* Featured Projects */}
          <section className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
                Featured Projects (Select up to 4)
              </h2>
              <Badge variant="outline">{featuredIds.length}/4 selected</Badge>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {publishedProjects.map((proj) => {
                const checked = featuredIds.includes(proj.id);
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => toggleFeatured(proj.id)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded border p-2.5 text-left transition-colors ${
                      checked
                        ? 'border-light-primary bg-light-primary-container/25 dark:border-dark-primary dark:bg-dark-primary-container/25'
                        : 'border-light-outline-variant bg-light-surface dark:border-dark-outline-variant dark:bg-dark-surface'
                    }`}
                  >
                    <img src={proj.coverImage?.src} alt="" className="h-9 w-12 shrink-0 rounded-sm object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                        {proj.title}
                      </p>
                      <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {proj.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            <Button
              className="w-fit"
              onClick={() =>
                setToast({
                  id: Date.now(),
                  variant: 'info',
                  title: 'Homepage settings updated locally',
                  message: 'Backend persistence will apply these changes to the live homepage.',
                })
              }
            >
              Save Changes (Preview)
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
              {previewImg && (
                <img src={previewImg.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/75 to-dark-surface/25" />
              <div className="relative z-10 flex flex-col gap-2">
                <h3 className="font-headline text-2xl font-medium text-dark-on-surface">
                  {headline || 'Every Frame Tells a Story.'}
                </h3>
                <p className="line-clamp-2 text-xs text-dark-on-surface/80">
                  {subtitle || 'Photography, Films & Creative Visuals.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="rounded bg-dark-primary px-3 py-1 text-[11px] font-medium text-dark-on-primary">
                    {primaryCtaLabel || 'Explore Portfolio'}
                  </span>
                  <span className="rounded border border-dark-on-surface/40 px-3 py-1 text-[11px] font-medium text-dark-on-surface">
                    {secondaryCtaLabel || 'Contact Us'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <MediaPicker
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(media) => {
          if (pickerTarget === 'poster') setPosterImage(media);
          else if (pickerTarget === 'slide') setSlides((prev) => [...prev, media]);
        }}
      />

      {toast && (
        <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
          <Toast
            key={toast.id}
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            duration={4000}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
