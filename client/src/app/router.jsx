import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { Skeleton } from '../components/ui/index.js';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { HomePage } from '../pages/HomePage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { RequireAdmin } from './RequireAdmin.jsx';

// Pages outside the landing route are split into separate chunks.
const named = (loader, name) => lazy(() => loader().then((module) => ({ default: module[name] })));

const PortfolioPage = named(() => import('../pages/PortfolioPage.jsx'), 'PortfolioPage');
const ProjectDetailsPage = named(() => import('../pages/ProjectDetailsPage.jsx'), 'ProjectDetailsPage');
const ServicesPage = named(() => import('../pages/ServicesPage.jsx'), 'ServicesPage');
const AboutPage = named(() => import('../pages/AboutPage.jsx'), 'AboutPage');
const ContactPage = named(() => import('../pages/ContactPage.jsx'), 'ContactPage');
const PrivacyPolicyPage = named(() => import('../pages/PrivacyPolicyPage.jsx'), 'PrivacyPolicyPage');
const AdminLoginPage = named(() => import('../pages/admin/AdminLoginPage.jsx'), 'AdminLoginPage');
const AdminForgotPasswordPage = named(() => import('../pages/admin/AdminForgotPasswordPage.jsx'), 'AdminForgotPasswordPage');
const AdminResetPasswordPage = named(() => import('../pages/admin/AdminResetPasswordPage.jsx'), 'AdminResetPasswordPage');
const AdminDashboardPage = named(() => import('../pages/admin/AdminDashboardPage.jsx'), 'AdminDashboardPage');
const AdminProjectsPage = named(() => import('../pages/admin/AdminProjectsPage.jsx'), 'AdminProjectsPage');
const AdminProjectEditorPage = named(() => import('../pages/admin/AdminProjectEditorPage.jsx'), 'AdminProjectEditorPage');
const AdminMediaPage = named(() => import('../pages/admin/AdminMediaPage.jsx'), 'AdminMediaPage');
const AdminCategoriesPage = named(() => import('../pages/admin/AdminCategoriesPage.jsx'), 'AdminCategoriesPage');
const AdminServicesPage = named(() => import('../pages/admin/AdminServicesPage.jsx'), 'AdminServicesPage');
const AdminHomepagePage = named(() => import('../pages/admin/AdminHomepagePage.jsx'), 'AdminHomepagePage');
const AdminAboutPage = named(() => import('../pages/admin/AdminAboutPage.jsx'), 'AdminAboutPage');
const AdminSettingsPage = named(() => import('../pages/admin/AdminSettingsPage.jsx'), 'AdminSettingsPage');

function PageFallback() {
  return (
    <div
      className="mx-auto flex max-w-[1280px] flex-col gap-gutter-md px-gutter-lg py-section-sm sm:px-gutter-xl"
      role="status"
      aria-label="Loading page"
    >
      <Skeleton className="h-10 w-1/2" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

const withSuspense = (element) => <Suspense fallback={<PageFallback />}>{element}</Suspense>;

export const router = createBrowserRouter([
  // Public Website Routes
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'portfolio', element: withSuspense(<PortfolioPage />) },
      { path: 'portfolio/:slug', element: withSuspense(<ProjectDetailsPage />) },
      { path: 'services', element: withSuspense(<ServicesPage />) },
      { path: 'about', element: withSuspense(<AboutPage />) },
      { path: 'contact', element: withSuspense(<ContactPage />) },
      { path: 'privacy', element: withSuspense(<PrivacyPolicyPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },

  { path: '/admin/login', element: withSuspense(<AdminLoginPage />) },
  { path: '/admin/forgot-password', element: withSuspense(<AdminForgotPasswordPage />) },
  { path: '/admin/reset-password', element: withSuspense(<AdminResetPasswordPage />) },

  // Admin CMS Routes (session verified via GET /auth/me; the API enforces authorization)
  {
    path: '/admin',
    element: (
      <RequireAdmin>
        <AdminLayout />
      </RequireAdmin>
    ),
    children: [
      { index: true, element: withSuspense(<AdminDashboardPage />) },
      { path: 'projects', element: withSuspense(<AdminProjectsPage />) },
      { path: 'projects/new', element: withSuspense(<AdminProjectEditorPage mode="create" />) },
      { path: 'projects/:id/edit', element: withSuspense(<AdminProjectEditorPage mode="edit" />) },
      { path: 'media', element: withSuspense(<AdminMediaPage />) },
      { path: 'categories', element: withSuspense(<AdminCategoriesPage />) },
      { path: 'services', element: withSuspense(<AdminServicesPage />) },
      { path: 'homepage', element: withSuspense(<AdminHomepagePage />) },
      { path: 'about', element: withSuspense(<AdminAboutPage />) },
      { path: 'settings', element: withSuspense(<AdminSettingsPage />) },
    ],
  },
]);
