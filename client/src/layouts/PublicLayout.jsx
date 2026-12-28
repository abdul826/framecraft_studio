import { Aperture, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { publicNavItems, siteConfig as fallbackConfig } from '../data/siteConfig.js';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { Button } from '../components/ui/index.js';
import { useGetSiteQuery } from '../store/api/siteApi.js';

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { data: site } = useGetSiteQuery();

  // Brand details come from the CMS; static values are only a fallback while loading or offline.
  const siteConfig = {
    brandName: site?.brandName ?? fallbackConfig.brandName,
    tagline: site?.tagline ?? fallbackConfig.tagline,
    location: site?.location ?? fallbackConfig.location,
    serviceArea: site?.serviceAreas?.length ? `Serving ${site.serviceAreas.join(', ')}` : '',
    phone: site?.phone || '',
    email: site?.email || '',
    socialLinks: [
      { label: 'Instagram', href: site?.socialLinks?.instagram },
      { label: 'YouTube', href: site?.socialLinks?.youtube },
      { label: 'Facebook', href: site?.socialLinks?.facebook },
    ].filter((social) => social.href),
  };

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface transition-colors duration-150 dark:bg-dark-surface dark:text-dark-on-surface">
      {/* Sticky Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-light-outline-variant bg-light-surface/95 backdrop-blur-xs dark:border-dark-outline-variant dark:bg-dark-surface/95">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-gutter-md px-gutter-lg sm:h-20 sm:px-gutter-xl">
          {/* Configurable Studio Brand */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-gutter-sm rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary">
              <Aperture className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg font-medium tracking-tight text-light-on-surface sm:text-xl dark:text-dark-on-surface">
              {siteConfig.brandName}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-gutter-xl md:flex">
            {publicNavItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `pb-1 font-label text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                    isActive
                      ? 'border-b border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Header Actions */}
          <div className="flex shrink-0 items-center gap-gutter-sm sm:gap-gutter-md">
            <ThemeToggle />

            <Button as={Link} to="/contact" className="hidden sm:inline-flex">
              Inquire Now
            </Button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="public-mobile-drawer"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded border border-light-outline-variant bg-light-surface-container text-light-on-surface transition-colors duration-150 hover:border-light-primary hover:text-light-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary md:hidden dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
            >
              {mobileMenuOpen ? (
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Accessible Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="presentation">
          <div
            className="absolute inset-0 bg-dark-surface/75 backdrop-blur-[2px]"
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            id="public-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="relative z-10 ml-auto flex h-full w-full max-w-xs flex-col border-l border-light-outline-variant bg-light-surface dark:border-dark-outline-variant dark:bg-dark-surface-container"
          >
            <div className="flex h-16 items-center justify-between border-b border-light-outline-variant px-gutter-lg dark:border-dark-outline-variant">
              <span className="font-headline text-lg font-medium text-light-on-surface dark:text-dark-on-surface">
                {siteConfig.brandName}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary focus-visible:outline-2 focus-visible:outline-light-primary dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:border-dark-primary dark:focus-visible:outline-dark-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Primary Navigation" className="flex flex-1 flex-col gap-1 p-gutter-lg">
              {publicNavItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded px-3 py-3 font-label text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                      isActive
                        ? 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high dark:hover:text-dark-on-surface'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="mt-6 border-t border-light-outline-variant pt-6 dark:border-dark-outline-variant">
                <Button
                  as={Link}
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  Inquire Now
                </Button>
              </div>
            </nav>

            <div className="border-t border-light-outline-variant px-gutter-lg py-4 text-xs text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              <p>{siteConfig.location}</p>
              <Link
                to="/privacy"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 inline-block underline-offset-4 hover:text-light-primary hover:underline dark:hover:text-dark-primary"
              >
                Privacy Policy
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Editorial 4-Column Footer */}
      <footer className="border-t border-light-outline-variant bg-light-surface-container py-section-sm dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-gutter-xl px-gutter-lg sm:grid-cols-2 md:grid-cols-4 sm:px-gutter-xl">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
              {siteConfig.brandName}
            </span>
            <p className="text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {siteConfig.tagline}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              Navigation
            </span>
            {publicNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="w-fit text-sm text-light-on-surface-variant transition-colors duration-150 hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              Studio Contact
            </span>
            <span className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {siteConfig.location}
            </span>
            {siteConfig.serviceArea && (
              <span className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {siteConfig.serviceArea}
              </span>
            )}
            {siteConfig.phone && (
              <a
                href={`tel:${siteConfig.phone.replace(/[^\d+]/g, '')}`}
                className="w-fit text-sm text-light-on-surface-variant hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
              >
                {siteConfig.phone}
              </a>
            )}
            {siteConfig.email && (
              <a
                href={`mailto:${siteConfig.email}`}
                className="w-fit text-sm text-light-on-surface-variant hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
              >
                {siteConfig.email}
              </a>
            )}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-xs font-medium uppercase tracking-widest text-light-primary dark:text-dark-primary">
              Follow &amp; Legal
            </span>
            <div className="flex flex-wrap items-center gap-gutter-md">
              {siteConfig.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
                >
                  {social.label}
                </a>
              ))}
            </div>
            <Link
              to="/privacy"
              className="mt-2 w-fit text-sm text-light-on-surface-variant transition-colors duration-150 hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface"
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
