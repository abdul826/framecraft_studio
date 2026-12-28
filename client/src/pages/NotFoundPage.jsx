import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/index.js';

export function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-[1280px] flex-col items-start justify-center gap-gutter-md px-gutter-lg py-section-md sm:px-gutter-xl">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-light-primary dark:text-dark-primary">
        Error 404
      </p>
      <h1 className="text-balance font-display text-4xl font-medium text-light-on-surface sm:text-6xl dark:text-dark-on-surface">
        Frame Not Found.
      </h1>
      <p className="max-w-md text-pretty font-body text-base leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
        The page you are looking for doesn&apos;t exist or may have been moved. Return home or browse published work in the portfolio.
      </p>
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button as={Link} to="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return Home
        </Button>
        <Button as={Link} to="/portfolio" variant="secondary">
          <Compass className="h-4 w-4" aria-hidden="true" />
          Explore Portfolio
        </Button>
      </div>
    </section>
  );
}
