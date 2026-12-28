import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminDataTable } from '../../components/admin/AdminDataTable.jsx';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { Badge, Button, ConfirmDialog, ErrorBanner, Input, Select } from '../../components/ui/index.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import { useGetAdminCategoriesQuery } from '../../store/api/categoryApi.js';
import {
  useDeleteProjectMutation,
  useGetAdminProjectsQuery,
  useUpdateProjectMutation,
} from '../../store/api/projectApi.js';

const PAGE_SIZE = 10;

export function AdminProjectsPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const params = {
    page,
    limit: PAGE_SIZE,
    ...(debouncedSearch ? { q: debouncedSearch } : {}),
    ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
    ...(categoryFilter !== 'all' ? { categoryId: categoryFilter } : {}),
  };
  const projectsQuery = useGetAdminProjectsQuery(params);
  const categoriesQuery = useGetAdminCategoriesQuery();
  const [updateProject] = useUpdateProjectMutation();
  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const rows = projectsQuery.data?.items ?? [];
  const pagination = projectsQuery.data?.pagination;

  const resetPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const toggleFeatured = async (project) => {
    try {
      await updateProject({ id: project.id, isFeatured: !project.isFeatured }).unwrap();
      setToast(makeToast('success', project.isFeatured ? 'Removed from featured' : 'Marked as featured'));
    } catch (err) {
      setToast(makeToast('error', 'Could not update featured state', getApiErrorMessage(err)));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProject(deleteTarget.id).unwrap();
      setToast(makeToast('success', 'Project deleted', `"${deleteTarget.title}" was removed.`));
      if (rows.length === 1 && page > 1) setPage((prev) => prev - 1);
    } catch (err) {
      setToast(makeToast('error', 'Could not delete project', getApiErrorMessage(err)));
    } finally {
      setDeleteTarget(null);
    }
  };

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
          <div>
            <p className="font-medium text-light-on-surface dark:text-dark-on-surface">{row.title}</p>
            <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              /portfolio/{row.slug}
            </p>
          </div>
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
      key: 'featured',
      label: 'Featured',
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleFeatured(row)}
          aria-label={row.isFeatured ? `Unfeature ${row.title}` : `Feature ${row.title}`}
          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
            row.isFeatured
              ? 'text-light-primary dark:text-dark-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface'
          }`}
        >
          <Star className={`h-4 w-4 ${row.isFeatured ? 'fill-current' : ''}`} aria-hidden="true" />
          <span>{row.isFeatured ? 'Yes' : 'No'}</span>
        </button>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Button as={Link} to={`/admin/projects/${row.id}/edit`} variant="ghost" size="icon" aria-label={`Edit ${row.title}`}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Delete ${row.title}`} onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  const hasFilters = Boolean(debouncedSearch) || statusFilter !== 'all' || categoryFilter !== 'all';

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            label="Search"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => resetPage(setStatusFilter)(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'published', label: 'Published' },
              { value: 'draft', label: 'Draft' },
            ]}
          />
          <Select
            label="Category"
            value={categoryFilter}
            onChange={(e) => resetPage(setCategoryFilter)(e.target.value)}
            options={[
              { value: 'all', label: 'All Categories' },
              ...(categoriesQuery.data ?? []).map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>

        <Button as={Link} to="/admin/projects/new">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Project
        </Button>
      </div>

      {projectsQuery.isError && (
        <ErrorBanner
          title="Could not load projects"
          message={getApiErrorMessage(projectsQuery.error)}
          onRetry={projectsQuery.refetch}
        />
      )}

      <AdminDataTable
        columns={columns}
        rows={rows}
        isLoading={projectsQuery.isLoading}
        emptyTitle={hasFilters ? 'No matching projects' : 'No projects yet'}
        emptyDescription={
          hasFilters ? 'Adjust your search or filter selections.' : 'Create your first project to get started.'
        }
        emptyAction={
          hasFilters ? (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setCategoryFilter('all');
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
          ) : (
            <Button as={Link} to="/admin/projects/new">
              Add Project
            </Button>
          )
        }
      />

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} projects
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title="Delete project?"
        description={deleteTarget ? `"${deleteTarget.title}" will be permanently deleted. This cannot be undone.` : ''}
        confirmLabel="Delete"
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
