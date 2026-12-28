import { ArrowRight, Briefcase, FolderKanban, LayoutTemplate, Pencil, Plus, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminDataTable } from '../../components/admin/AdminDataTable.jsx';
import { Badge, Button, ErrorBanner, Skeleton } from '../../components/ui/index.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import { useGetAdminCategoriesQuery } from '../../store/api/categoryApi.js';
import { useGetAdminProjectsQuery } from '../../store/api/projectApi.js';
import { useGetAdminServicesQuery } from '../../store/api/serviceApi.js';

const QUICK_ACTIONS = [
  { label: 'Upload Media', description: 'Upload photos and videos to the media library.', to: '/admin/media', icon: FolderKanban },
  { label: 'Hero Mode', description: 'Configure Video or Slideshow mode.', to: '/admin/homepage', icon: LayoutTemplate },
  { label: 'Manage Services', description: 'Update service descriptions and order.', to: '/admin/services', icon: Briefcase },
  { label: 'Contact Details', description: 'Configure WhatsApp, phone, and socials.', to: '/admin/settings', icon: Settings },
];

export function AdminDashboardPage() {
  const recent = useGetAdminProjectsQuery({ limit: 5 });
  const published = useGetAdminProjectsQuery({ limit: 1, status: 'published' });
  const drafts = useGetAdminProjectsQuery({ limit: 1, status: 'draft' });
  const services = useGetAdminServicesQuery();
  const categories = useGetAdminCategoriesQuery();

  const queries = [recent, published, drafts, services, categories];
  const isLoading = queries.some((query) => query.isLoading);
  const failed = queries.find((query) => query.isError);

  const stats = [
    { label: 'Total Projects', value: recent.data?.pagination?.total ?? 0 },
    { label: 'Published', value: published.data?.pagination?.total ?? 0 },
    { label: 'Drafts', value: drafts.data?.pagination?.total ?? 0 },
    { label: 'Active Services', value: (services.data ?? []).filter((s) => s.isActive).length },
    { label: 'Categories', value: (categories.data ?? []).filter((c) => c.isActive).length },
  ];

  const columns = [
    {
      key: 'title',
      label: 'Project',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.coverImage && (
            <img
              src={row.coverImage.thumbnailUrl || row.coverImage.url}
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
    { key: 'category', label: 'Category', render: (row) => row.category?.name ?? '—' },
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
      render: (row) => new Date(row.updatedAt).toLocaleDateString(),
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
      {failed && (
        <ErrorBanner
          title="Could not load dashboard data"
          message={getApiErrorMessage(failed.error)}
          onRetry={() => queries.forEach((query) => query.isError && query.refetch())}
        />
      )}

      <div className="flex flex-wrap items-center justify-end gap-3">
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
            {isLoading ? (
              <Skeleton className="mt-1 h-8 w-12" />
            ) : (
              <span className="font-headline text-3xl font-medium text-light-on-surface dark:text-dark-on-surface">
                {stat.value}
              </span>
            )}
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

        <AdminDataTable
          columns={columns}
          rows={recent.data?.items ?? []}
          emptyTitle="No projects yet"
          emptyDescription="Create your first project to see it here."
        />
      </section>
    </div>
  );
}
