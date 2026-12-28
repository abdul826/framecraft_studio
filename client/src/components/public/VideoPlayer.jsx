import { PlayCircle } from 'lucide-react';
import { useState } from 'react';

export function VideoPlayer({ videoUrl, posterImage, caption, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (videoUrl && !failed) {
    return (
      <div className={`overflow-hidden rounded-sm border border-dark-outline-variant bg-dark-surface ${className}`}>
        <video
          controls
          playsInline
          preload="metadata"
          poster={posterImage?.src}
          onError={() => setFailed(true)}
          className="aspect-video w-full object-cover"
        >
          <source src={videoUrl} />
        </video>
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden rounded-sm border border-light-outline-variant bg-dark-surface dark:border-dark-outline-variant ${className}`}
    >
      {posterImage && (
        <img
          src={posterImage.src}
          alt={caption ?? posterImage.alt ?? 'Video poster fallback'}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover opacity-75"
        />
      )}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-dark-surface/55 p-6 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-dark-primary/60 bg-dark-surface/80 text-dark-primary">
          <PlayCircle className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="font-label text-sm font-medium text-dark-on-surface">
          {failed ? 'Video could not be loaded — showing fallback poster' : 'Video preview placeholder'}
        </p>
        <p className="max-w-md text-xs text-dark-on-surface-variant">
          Real video playback connects once studio footage is uploaded to the media CDN.
        </p>
      </div>
    </div>
  );
}
