import { Aperture, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../data/siteConfig.js';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { Badge, Button } from '../components/ui/index.js';

export function AdminLoginPlaceholderPage() {
  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface transition-colors duration-150 dark:bg-dark-surface dark:text-dark-on-surface">
      <header className="flex h-16 items-center justify-between border-b border-light-outline-variant px-gutter-lg sm:px-gutter-xl dark:border-dark-outline-variant">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-light-on-surface hover:text-light-primary dark:text-dark-on-surface dark:hover:text-dark-primary"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary">
            <Aperture className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-lg font-medium">{siteConfig.brandName}</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-gutter-lg py-section-sm">
        <div className="flex w-full max-w-md flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div className="flex items-center gap-2">
            <Badge variant="primary">Admin Auth Route</Badge>
            <Badge>
              <span className="font-mono">/admin/login</span>
            </Badge>
          </div>
          <h1 className="font-headline text-3xl font-medium text-light-on-surface dark:text-dark-on-surface">
            Studio CMS Sign In
          </h1>
          <p className="text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Standalone route placeholder separated from Public and Admin sidebar layouts. Authentication is deferred to a later phase.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button as={Link} to="/admin">
              Open Admin Layout
            </Button>
            <Button as={Link} to="/" variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Public Site
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
