import { Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroSlideshow, HeroSlideshowControls } from './HeroSlideshow.jsx';

export function HeroSection({ hero }) {
  const {
    mode = 'slideshow',
    eyebrow,
    headline,
    subtitle,
    primaryCta,
    secondaryCta,
    videoUrl,
    posterImage,
    slides = [],
  } = hero ?? {};

  const videoRef = useRef(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const [slideshowState, setSlideshowState] = useState(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const canPlayVideo = mode === 'video' && Boolean(videoUrl) && !videoFailed && !prefersReducedMotion;
  const isSlideshowMode = mode === 'slideshow' && slides.length > 0;

  const toggleVideoPlayback = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => setVideoFailed(true));
      setVideoPaused(false);
    } else {
      el.pause();
      setVideoPaused(true);
    }
  }, []);

  const handleKeyDown = (event) => {
    if (!isSlideshowMode || !slideshowState) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      slideshowState.goToPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      slideshowState.goToNext();
    }
  };

  return (
    <section
      onKeyDown={handleKeyDown}
      className="relative flex min-h-[600px] items-end overflow-hidden bg-dark-surface sm:min-h-[680px] lg:min-h-[760px]"
    >
      {/* Background Media Layer */}
      {isSlideshowMode ? (
        <HeroSlideshow slides={slides} onControlsReady={setSlideshowState} />
      ) : canPlayVideo ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster={posterImage?.src}
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        >
          <source src={videoUrl} />
        </video>
      ) : posterImage ? (
        <img
          src={posterImage.src}
          alt={posterImage.alt}
          loading="eager"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-dark-surface-container-high via-dark-surface to-dark-surface"
          aria-hidden="true"
        />
      )}

      {/* Cinematic Scrim for WCAG Contrast */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/70 to-dark-surface/30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark-surface/90 via-dark-surface/45 to-transparent"
        aria-hidden="true"
      />

      {/* Hero Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-col justify-between gap-gutter-lg px-gutter-lg py-section-sm sm:px-gutter-xl sm:py-section-md lg:flex-row lg:items-end lg:gap-gutter-xl">
        <div className="flex max-w-2xl flex-col gap-gutter-md sm:gap-gutter-lg">
          {eyebrow && (
            <span className="font-label text-xs font-medium uppercase tracking-[0.16em] text-dark-primary">
              {eyebrow}
            </span>
          )}

          <h1 className="text-balance font-display text-[32px] font-medium leading-[38px] tracking-[-0.5px] text-dark-on-surface sm:text-5xl sm:leading-[54px] lg:text-[64px] lg:leading-[70px] lg:tracking-[-1px]">
            {headline}
          </h1>

          {subtitle && (
            <p className="max-w-prose text-pretty font-body text-base leading-relaxed text-dark-on-surface/85 sm:text-lg">
              {subtitle}
            </p>
          )}

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-gutter-md">
            {primaryCta && (
              <Link
                to={primaryCta.to}
                className="inline-flex w-full items-center justify-center rounded bg-dark-primary px-8 py-3.5 font-label text-sm font-medium text-dark-on-primary transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:w-auto"
              >
                {primaryCta.label}
              </Link>
            )}
            {secondaryCta && (
              <Link
                to={secondaryCta.to}
                className="inline-flex w-full items-center justify-center rounded border border-dark-on-surface/40 bg-dark-surface/50 px-8 py-3.5 font-label text-sm font-medium text-dark-on-surface transition-colors duration-150 hover:bg-dark-surface/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:w-auto"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        </div>

        {/* Presentation Controls (no public Mode A/B switcher) */}
        {isSlideshowMode && slideshowState && (
          <HeroSlideshowControls
            activeIndex={slideshowState.activeIndex}
            count={slideshowState.count}
            isPaused={slideshowState.isPaused}
            onPrev={slideshowState.goToPrev}
            onNext={slideshowState.goToNext}
            onTogglePause={slideshowState.togglePause}
            onSelectSlide={slideshowState.setActiveIndex}
          />
        )}

        {canPlayVideo && (
          <button
            type="button"
            onClick={toggleVideoPlayback}
            aria-label={videoPaused ? 'Play background video' : 'Pause background video'}
            aria-pressed={videoPaused}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center self-start rounded-full border border-dark-outline bg-dark-surface-container/85 text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary lg:self-end"
          >
            {videoPaused ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </section>
  );
}
