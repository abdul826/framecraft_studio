import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../ThemeToggle.jsx';

// Centered card layout for the short owner-only account screens (forgot / reset password).
export function AuthCardLayout({ title, description, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface dark:bg-dark-surface dark:text-dark-on-surface">
      <header className="flex h-16 items-center justify-between border-b border-light-outline-variant px-gutter-lg sm:px-gutter-xl dark:border-dark-outline-variant">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-label text-xs font-medium text-light-on-surface-variant hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Public Site</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-gutter-lg py-section-sm">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg sm:p-gutter-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div>
            <h1 className="font-headline text-3xl font-medium text-light-on-surface dark:text-dark-on-surface">{title}</h1>
            {description && (
              <p className="mt-1.5 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{description}</p>
            )}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
