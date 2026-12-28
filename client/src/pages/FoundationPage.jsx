import { RotateCcw } from 'lucide-react';
import { useTheme } from '../app/ThemeProvider.jsx';
import { mockMedia } from '../data/mockMedia.js';

const COLOR_SWATCHES = [
  {
    name: 'Surface',
    className: 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant',
    hex: 'Dark #0B0B0D / Light #FAF9F6',
  },
  {
    name: 'Container',
    className: 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant',
    hex: 'Dark #171719 / Light #F0EEE9',
  },
  {
    name: 'Accent / Primary',
    className: 'bg-light-primary dark:bg-dark-primary',
    hex: 'Dark #C6A77A / Light #735A34',
  },
  {
    name: 'Secondary Accent',
    className: 'bg-light-accent dark:bg-dark-accent',
    hex: 'Dark #C6A77A / Light #A47C48',
  },
];

export function FoundationPage() {
  const { theme, isManual, toggleTheme, resetToSystemTheme } = useTheme();
  const sampleHero = mockMedia[0];

  return (
    <section className="mx-auto max-w-[1280px] px-gutter-lg py-section-sm md:py-section-md">
      <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.14em] text-light-primary dark:text-dark-primary">
            Frontend Foundation Initialized
          </p>
          <h1 className="font-display text-4xl font-medium leading-tight tracking-tight text-light-on-surface sm:text-5xl md:text-[64px] md:leading-[70px] md:tracking-[-1px] dark:text-dark-on-surface">
            FrameCraft Studio
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-light-on-surface-variant md:text-lg dark:text-dark-on-surface-variant">
            Minimal application shell confirming React, Vite, Tailwind CSS design tokens, React Router, Lucide icons, and persistent dual-theme switching. Full Public Website and Admin CMS pages are intentionally deferred.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center rounded bg-light-primary px-5 py-2.5 text-sm font-medium text-light-on-primary transition-opacity duration-150 hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary"
            >
              Toggle Theme ({theme})
            </button>

            {isManual && (
              <button
                type="button"
                onClick={resetToSystemTheme}
                className="inline-flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container px-4 py-2.5 text-sm font-medium text-light-on-surface transition-colors duration-150 hover:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:border-dark-primary"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Use System Preference
              </button>
            )}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="rounded-md border border-light-outline-variant bg-light-surface-container p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container"
              >
                <div className={`mb-3 h-10 w-full rounded-sm ${swatch.className}`} />
                <p className="text-sm font-medium text-light-on-surface dark:text-dark-on-surface">{swatch.name}</p>
                <p className="mt-0.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {swatch.hex}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container">
            {sampleHero && (
              <img
                src={sampleHero.src}
                alt={sampleHero.alt}
                className="aspect-[16/10] w-full object-cover"
              />
            )}
            <div className="p-5">
              <p className="text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                Active Theme Status
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-4 border-b border-light-outline-variant pb-2 dark:border-dark-outline-variant">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Mode</dt>
                  <dd className="font-mono uppercase text-light-on-surface dark:text-dark-on-surface">{theme}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-light-outline-variant pb-2 dark:border-dark-outline-variant">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Source</dt>
                  <dd className="font-mono text-light-on-surface dark:text-dark-on-surface">
                    {isManual ? 'localStorage' : 'system (prefers-color-scheme)'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-light-on-surface-variant dark:text-dark-on-surface-variant">Mock Assets</dt>
                  <dd className="font-mono text-light-on-surface dark:text-dark-on-surface">
                    {mockMedia.length} optimized WebP files
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
