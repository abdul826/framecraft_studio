import {
  Aperture,
  Briefcase,
  ExternalLink,
  FolderKanban,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Settings,
  Tag,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { adminNavItems, siteConfig } from '../data/siteConfig.js';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { useSeo } from '../lib/useSeo.js';
import { useLogoutMutation } from '../store/api/authApi.js';

const ICON_MAP = {
  LayoutDashboard,
  Images,
  FolderKanban,
  Tag,
  Briefcase,
  LayoutTemplate,
  User,
  Settings,
};

function getPageHeader(pathname) {
  if (pathname === '/admin/projects/new') {
    return { title: 'New Project', description: 'Create a portfolio project and manage its gallery.' };
  }
  if (/^\/admin\/projects\/[^/]+\/edit$/.test(pathname)) {
    return { title: 'Edit Project', description: 'Update project details, gallery items, and visibility.' };
  }

  const matched = adminNavItems.find((item) =>
    item.end ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`),
  );

  return (
    matched ?? {
      title: 'Admin CMS',
      description: 'Manage FrameCraft Studio content and settings.',
    }
  );
}

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [logout] = useLogoutMutation();
  const pageHeader = getPageHeader(pathname);

  useSeo({ title: `${pageHeader.title} — Studio CMS`, noindex: true });

  const handleSignOut = async () => {
    setSidebarOpen(false);
    try {
      await logout().unwrap();
    } catch {
      // The session cookie may already be gone; proceed to the sign-in screen either way.
    }
    navigate('/admin/login', { replace: true });
  };

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface transition-colors duration-150 lg:flex-row dark:bg-dark-surface dark:text-dark-on-surface">
      {/* Desktop Sidebar + Mobile Collapsible Navigation */}
      <aside className="flex shrink-0 flex-col border-b border-light-outline-variant bg-light-surface-container lg:sticky lg:top-0 lg:h-screen lg:w-[260px] lg:border-b-0 lg:border-r dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="flex flex-col gap-gutter-lg p-gutter-md lg:flex-1 lg:overflow-y-auto lg:p-gutter-lg">
          {/* Brand Row */}
          <div className="flex items-center justify-between">
            <Link
              to="/admin"
              className="flex items-center gap-gutter-sm rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary">
                <Aperture className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-headline text-base font-medium text-light-on-surface dark:text-dark-on-surface">
                  {siteConfig.brandShortName}
                </span>
                <span className="font-label text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {siteConfig.cmsLabel}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Close admin menu' : 'Toggle admin menu'}
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar-nav"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded border border-light-outline-variant text-light-on-surface transition-colors duration-150 hover:border-light-primary focus-visible:outline-2 focus-visible:outline-light-primary lg:hidden dark:border-dark-outline-variant dark:text-dark-on-surface dark:hover:border-dark-primary dark:focus-visible:outline-dark-primary"
            >
              {sidebarOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Sidebar Navigation */}
          <nav
            id="admin-sidebar-nav"
            aria-label="Admin Navigation"
            className={`${sidebarOpen ? 'flex' : 'hidden'} flex-col gap-1 lg:flex`}
          >
            {adminNavItems.map((item) => {
              const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-gutter-sm rounded px-3 py-2.5 font-label text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                      isActive
                        ? 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high dark:hover:text-dark-on-surface'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* Mobile-only Footer Links */}
            <div className="mt-3 flex items-center justify-between border-t border-light-outline-variant pt-3 lg:hidden dark:border-dark-outline-variant">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Public Site</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-light-on-surface-variant hover:text-error dark:text-dark-on-surface-variant"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Desktop Sidebar Footer */}
        <div className="hidden items-center justify-between border-t border-light-outline-variant p-gutter-lg lg:flex dark:border-dark-outline-variant">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-sm font-label text-xs font-medium text-light-on-surface-variant transition-colors duration-150 hover:text-light-primary focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary dark:focus-visible:outline-dark-primary"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>View Public Site</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded text-light-on-surface-variant transition-colors duration-150 hover:bg-light-surface-container-high hover:text-error focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high dark:focus-visible:outline-dark-primary"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Admin Topbar */}
        <header className="border-b border-light-outline-variant bg-light-surface px-gutter-lg py-gutter-md lg:px-gutter-xl lg:py-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-headline text-2xl font-medium text-light-on-surface sm:text-3xl dark:text-dark-on-surface">
                  {pageHeader.title}
                </h1>
              </div>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {pageHeader.description}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="flex-1 px-gutter-lg py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
          <div className="mx-auto max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
