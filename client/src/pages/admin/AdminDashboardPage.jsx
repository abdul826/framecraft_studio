import { ArrowRight, Briefcase, FolderKanban, LayoutTemplate, Pencil, Plus, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminDataTable } from '../../components/admin/AdminDataTable.jsx';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { Badge, Button } from '../../components/ui/index.js';
import { sampleCategories, sampleProjects, sampleServices } from '../../data/siteData.js';

const QUICK_ACTIONS = [
  { label: 'Upload Media', description: 'Preview drag-and-drop media uploads.', to: '/admin/media', icon: FolderKanban },
  { label: 'Hero Mode', description: 'Configure Video or Slideshow mode.', to: '/admin/homepage', icon: LayoutTemplate },
  { label: 'Manage Services', description: 'Update service descriptions and order.', to: '/admin/services', icon: Briefcase },
  { label: 'Contact Details', description: 'Configure WhatsApp, phone, and socials.', to: '/admin/settings', icon: Settings },
];

export function AdminDashboardPage() {
  const publishedCount = sampleProjects.filter((p) => p.status === 'published').length;
  const draftCount = sampleProjects.filter((p) => p.status === 'draft').length;
  const activeServicesCount = sampleServices.filter((s) => s.isActive).length;
  const activeCategoriesCount = sampleCategories.filter((c) => c.isActive).length;

  const stats = [
    { label: 'Total Projects', value: sampleProjects.length },
    { label: 'Published', value: publishedCount },
    { label: 'Drafts', value: draftCount },
    { label: 'Active Services', value: activeServicesCount },
    { label: 'Categories', value: activeCategoriesCount },
  ];

  const columns = [
    {
      key: 'title',
      label: 'Project',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.coverImage && (
            <img
              src={row.coverImage.src}
              alt=""
              className="h-10 w-14 shrink-0 rounded-sm object-cover"
            />
          )}
          <span className="font-medium text-light-on-surface dark:text-dark-on-surface">
            {row.title}
          </span>
        </div>
      ),
    },
    { key: 'category', label: 'Category' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'published' ? 'success' : 'warning'}>
          {row.status === 'published' ? 'Published' : 'Draft'}
        </Badge>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Updated',
      cellClassName: 'font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant',
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <Button as={Link} to={`/admin/projects/${row.id}/edit`} variant="ghost" size="icon" aria-label={`Edit ${row.title}`}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <BackendNotice message="Sample counts and recent projects shown for UI preview. Live MongoDB metrics and authentication connect in the backend phase." />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant="outline">Sample Dashboard Values</Badge>
        <Button as={Link} to="/admin/projects/new">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Project
        </Button>
      </div>

      {/* KPI Cards */}
      <section aria-label="Studio Summary Metrics" className="grid grid-cols-2 gap-gutter-md md:grid-cols-5">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="flex flex-col gap-1 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container"
          >
            <span className="font-label text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {stat.label}
            </span>
            <span className="font-headline text-3xl font-medium text-light-on-surface dark:text-dark-on-surface">
              {stat.value}
            </span>
          </article>
        ))}
      </section>

      {/* Quick Actions */}
      <section className="flex flex-col gap-4">
        <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="flex flex-col gap-2 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg transition-colors duration-150 hover:border-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:hover:border-dark-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                    {action.label}
                  </span>
                  <Icon className="h-4 w-4 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                </div>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Projects */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
            Recent Projects
          </h2>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1 font-label text-xs font-medium text-light-primary hover:opacity-80 dark:text-dark-primary"
          >
            <span>Manage All Projects</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <AdminDataTable columns={columns} rows={sampleProjects.slice(0, 4)} />
      </section>
    </div>
  );
}
