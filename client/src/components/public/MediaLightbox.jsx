import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { VideoPlayer } from './VideoPlayer.jsx';

export function MediaLightbox({
  items = [],
  activeIndex = null,
  onClose,
  onChangeIndex,
}) {
  const closeBtnRef = useRef(null);
  const touchStartX = useRef(null);

  const isOpen = activeIndex !== null && items[activeIndex] != null;
  const count = items.length;
  const current = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevFocused = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose?.();
      } else if (event.key === 'ArrowLeft' && count > 1) {
        event.preventDefault();
        onChangeIndex?.((activeIndex - 1 + count) % count);
      } else if (event.key === 'ArrowRight' && count > 1) {
        event.preventDefault();
        onChangeIndex?.((activeIndex + 1) % count);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocused instanceof HTMLElement) {
        prevFocused.focus();
      }
    };
  }, [activeIndex, count, isOpen, onChangeIndex, onClose]);

  if (!isOpen || !current) return null;

  const goPrev = () => onChangeIndex?.((activeIndex - 1 + count) % count);
  const goNext = () => onChangeIndex?.((activeIndex + 1) % count);

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null || count <= 1) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen media viewer"
      className="fixed inset-0 z-50 flex flex-col bg-dark-surface/95 text-dark-on-surface"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 border-b border-dark-outline-variant px-4 py-3 sm:px-6">
        <span className="font-mono text-xs text-dark-on-surface-variant">
          {activeIndex + 1} / {count}
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close fullscreen viewer"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-dark-outline text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
        {count > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous media item"
            className="absolute left-3 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-dark-outline bg-dark-surface-container/90 text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        <div className="flex max-h-full w-full max-w-5xl items-center justify-center">
          {current.type === 'video' ? (
            <div className="w-full max-w-4xl">
              <VideoPlayer
                videoUrl={current.videoUrl}
                posterImage={current.media}
                caption={current.caption}
              />
            </div>
          ) : (
            <img
              src={current.media?.src}
              alt={current.caption ?? current.media?.alt ?? 'Gallery item'}
              className="max-h-[75vh] w-auto max-w-full rounded-sm object-contain"
            />
          )}
        </div>

        {count > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next media item"
            className="absolute right-3 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-dark-outline bg-dark-surface-container/90 text-dark-on-surface transition-colors duration-150 hover:border-dark-primary hover:text-dark-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-primary sm:right-6"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Caption Bar */}
      {current.caption && (
        <div className="border-t border-dark-outline-variant px-4 py-3 text-center text-sm text-dark-on-surface-variant sm:px-6">
          {current.caption}
        </div>
      )}
    </div>
  );
}
