import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import { AboutPage } from '../pages/AboutPage.jsx';
import { ContactPage } from '../pages/ContactPage.jsx';
import { HomePage } from '../pages/HomePage.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { PortfolioPage } from '../pages/PortfolioPage.jsx';
import { PrivacyPolicyPage } from '../pages/PrivacyPolicyPage.jsx';
import { ProjectDetailsPage } from '../pages/ProjectDetailsPage.jsx';
import { ServicesPage } from '../pages/ServicesPage.jsx';
import { AdminAboutPage } from '../pages/admin/AdminAboutPage.jsx';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage.jsx';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage.jsx';
import { AdminHomepagePage } from '../pages/admin/AdminHomepagePage.jsx';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage.jsx';
import { AdminMediaPage } from '../pages/admin/AdminMediaPage.jsx';
import { AdminProjectEditorPage } from '../pages/admin/AdminProjectEditorPage.jsx';
import { AdminProjectsPage } from '../pages/admin/AdminProjectsPage.jsx';
import { AdminServicesPage } from '../pages/admin/AdminServicesPage.jsx';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage.jsx';

export const router = createBrowserRouter([
  // Public Website Routes
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'portfolio', element: <PortfolioPage /> },
      { path: 'portfolio/:slug', element: <ProjectDetailsPage /> },
      { path: 'services', element: <ServicesPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'privacy', element: <PrivacyPolicyPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },

  // Standalone Admin Sign-In Route (UI preview only; no real auth)
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },

  // Admin CMS Routes (auth guard connects in backend integration phase)
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'projects', element: <AdminProjectsPage /> },
      { path: 'projects/new', element: <AdminProjectEditorPage mode="create" /> },
      { path: 'projects/:id/edit', element: <AdminProjectEditorPage mode="edit" /> },
      { path: 'media', element: <AdminMediaPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'services', element: <AdminServicesPage /> },
      { path: 'homepage', element: <AdminHomepagePage /> },
      { path: 'about', element: <AdminAboutPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  },
]);
