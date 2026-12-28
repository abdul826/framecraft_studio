import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReduced(event.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  return reduced;
}

export function HeroSlideshow({
  slides = [],
  intervalMs = 6000,
  onControlsReady,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);

  const count = slides.length;

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsPaused(true);
    }
  }, [prefersReducedMotion]);

  const goToNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goToPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  useEffect(() => {
    if (count <= 1 || isPaused || prefersReducedMotion) return undefined;
    const timer = window.setInterval(goToNext, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, goToNext, intervalMs, isPaused, prefersReducedMotion]);

  useEffect(() => {
    if (onControlsReady) {
      onControlsReady({
        activeIndex,
        count,
        isPaused,
        prefersReducedMotion,
        goToPrev,
        goToNext,
        togglePause,
        setActiveIndex,
      });
    }
  }, [activeIndex, count, goToNext, goToPrev, isPaused, onControlsReady, prefersReducedMotion, togglePause]);

  if (count === 0) return null;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured studio photographs"
    >
      {slides.map((slide, index) => {
        const isActive = index === activeIndex;
        return (
          <img
            key={slide.id ?? index}
            src={slide.src}
            alt={isActive ? slide.alt : ''}
            aria-hidden={!isActive}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding={index === 0 ? 'sync' : 'async'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        );
      })}
      <span className="sr-only" aria-live={isPaused ? 'polite' : 'off'}>
        Slide {activeIndex + 1} of {count}: {slides[activeIndex]?.alt}
      </span>
    </div>
  );
}

export function HeroSlideshowControls({
  activeIndex = 0,
  count = 0,
  isPaused = false,
  onPrev,
  onNext,
  onTogglePause,
  onSelectSlide,
}) {
  if (count <= 1) return null;

  return (
    <div className="flex flex-col items-start gap-2.5 lg:items-end">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous hero photograph"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-dark-outline bg-dark-surface-container/85 text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          aria-label={isPaused ? 'Play hero slideshow' : 'Pause hero slideshow'}
          aria-pressed={isPaused}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-dark-outline bg-dark-surface-container/85 text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary"
        >
          {isPaused ? (
            <Play className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Pause className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label="Next hero photograph"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-dark-outline bg-dark-surface-container/85 text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center gap-2" role="group" aria-label="Select hero slide">
        {Array.from({ length: count }).map((_, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelectSlide?.(index)}
              aria-label={`Show slide ${index + 1} of ${count}`}
              aria-current={active ? 'true' : undefined}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary ${
                active
                  ? 'w-7 bg-dark-primary'
                  : 'w-2 bg-dark-on-surface/40 hover:bg-dark-on-surface/70'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
