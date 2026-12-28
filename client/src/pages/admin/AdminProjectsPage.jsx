import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminDataTable } from '../../components/admin/AdminDataTable.jsx';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { Badge, Button, ConfirmDialog, Input, Select, Toast } from '../../components/ui/index.js';
import { sampleCategories, sampleProjects } from '../../data/siteData.js';

export function AdminProjectsPage() {
  const [projects, setProjects] = useState(sampleProjects);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const matchesQuery =
        !query.trim() ||
        project.title.toLowerCase().includes(query.toLowerCase()) ||
        project.category.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || project.categorySlug === categoryFilter;
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [categoryFilter, projects, query, statusFilter]);

  const toggleFeatured = (id) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isFeatured: !p.isFeatured } : p)),
    );
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Featured state updated locally',
      message: 'Backend persistence will be wired in the API integration phase.',
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Removed from preview list',
      message: `"${deleteTarget.title}" removed in local state only — refresh restores sample data.`,
    });
    setDeleteTarget(null);
  };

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
          <div>
            <p className="font-medium text-light-on-surface dark:text-dark-on-surface">{row.title}</p>
            <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              /portfolio/{row.slug}
            </p>
          </div>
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
      key: 'featured',
      label: 'Featured',
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleFeatured(row.id)}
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

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice />

      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            label="Search"
            placeholder="Search projects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'published', label: 'Published' },
              { value: 'draft', label: 'Draft' },
            ]}
          />
          <Select
            label="Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Categories' },
              ...sampleCategories.map((c) => ({ value: c.slug, label: c.name })),
            ]}
          />
        </div>

        <Button as={Link} to="/admin/projects/new">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Project
        </Button>
      </div>

      <AdminDataTable
        columns={columns}
        rows={filtered}
        emptyTitle="No matching projects"
        emptyDescription="Adjust your search or filter selections."
        emptyAction={
          <Button
            variant="secondary"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
              setCategoryFilter('all');
            }}
          >
            Clear Filters
          </Button>
        }
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete project?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.title}" from this preview list? No database record is modified.`
            : ''
        }
        confirmLabel="Remove"
      />

      {toast && (
        <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
          <Toast
            key={toast.id}
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            duration={4000}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
