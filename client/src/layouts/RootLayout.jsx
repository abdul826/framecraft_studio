import { Camera } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle.jsx';

export function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface transition-colors duration-150 dark:bg-dark-surface dark:text-dark-on-surface">
      <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface/95 backdrop-blur-xs dark:border-dark-outline-variant dark:bg-dark-surface/95">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-gutter-lg">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-light-on-surface transition-colors duration-150 hover:text-light-primary dark:text-dark-on-surface dark:hover:text-dark-primary"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded border border-light-primary/50 text-light-primary dark:border-dark-primary/50 dark:text-dark-primary">
              <Camera className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-medium tracking-tight">FrameCraft Studio</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/missing-route-preview"
              className="text-xs font-medium tracking-wide text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
            >
              Test 404 Route
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-light-outline-variant py-6 dark:border-dark-outline-variant">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-2 px-gutter-lg text-xs text-light-on-surface-variant sm:flex-row sm:items-center dark:text-dark-on-surface-variant">
          <span>FrameCraft Studio — Frontend Foundation Shell</span>
          <span className="font-mono">Indore &amp; Bhopal</span>
        </div>
      </footer>
    </div>
  );
}
