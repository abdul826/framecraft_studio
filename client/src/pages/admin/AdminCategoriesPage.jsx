import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdminDataTable } from '../../components/admin/AdminDataTable.jsx';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { Badge, Button, ConfirmDialog, Input, Modal, Textarea, Toast, Toggle } from '../../components/ui/index.js';
import { sampleCategories } from '../../data/siteData.js';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState(sampleCategories);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.slug.includes(q))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, query]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? '');
    setIsActive(cat.isActive);
    setFormError('');
    setModalOpen(true);
  };

  const saveCategory = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    const cleanSlug =
      slug.trim() ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    if (editing) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editing.id ? { ...c, name: name.trim(), slug: cleanSlug, description, isActive } : c)),
      );
    } else {
      setCategories((prev) => [
        ...prev,
        {
          id: `cat-${Date.now()}`,
          name: name.trim(),
          slug: cleanSlug,
          description,
          sortOrder: prev.length + 1,
          isActive,
          projectCount: 0,
        },
      ]);
    }

    setModalOpen(false);
    setToast({
      id: Date.now(),
      variant: 'info',
      title: editing ? 'Category updated locally' : 'Category added locally',
      message: 'Backend persistence will connect in the Express/MongoDB phase.',
    });
  };

  const moveCategory = (id, dir) => {
    setCategories((prev) => {
      const sorted = [...prev].sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = sorted.findIndex((c) => c.id === id);
      const target = idx + dir;
      if (target < 0 || target >= sorted.length) return prev;
      const tempOrder = sorted[idx].sortOrder;
      sorted[idx] = { ...sorted[idx], sortOrder: sorted[target].sortOrder };
      sorted[target] = { ...sorted[target], sortOrder: tempOrder };
      return sorted;
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.projectCount > 0) {
      setToast({
        id: Date.now(),
        variant: 'warning',
        title: 'Category is in use',
        message: `"${deleteTarget.name}" has ${deleteTarget.projectCount} assigned project(s). Reassign projects before deleting.`,
      });
      setDeleteTarget(null);
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Removed locally',
      message: `"${deleteTarget.name}" removed from preview state.`,
    });
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'name',
      label: 'Category',
      render: (row) => (
        <div>
          <p className="font-medium text-light-on-surface dark:text-dark-on-surface">{row.name}</p>
          <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {row.slug}
          </p>
        </div>
      ),
    },
    {
      key: 'projectCount',
      label: 'Projects',
      cellClassName: 'font-mono text-xs',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'default'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'order',
      label: 'Order',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label={`Move ${row.name} up`} onClick={() => moveCategory(row.id, -1)}>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Move ${row.name} down`} onClick={() => moveCategory(row.id, 1)}>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      cellClassName: 'text-right',
      render: (row) => (
        <div className="inline-flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label={`Edit ${row.name}`} onClick={() => openEdit(row)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={`Delete ${row.name}`} onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <Input
          label="Search Categories"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or slug..."
          leftIcon={<Search className="h-4 w-4" />}
          className="sm:max-w-sm sm:flex-1"
        />
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      <AdminDataTable
        columns={columns}
        rows={filtered}
        emptyTitle="No matching categories"
        emptyDescription="Try another search term or add a category."
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveCategory}>{editing ? 'Update' : 'Create'}</Button>
          </>
        }
      >
        <form onSubmit={saveCategory} className="flex flex-col gap-4">
          <Input
            label="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={formError}
            placeholder="e.g., Wedding"
          />
          <Input
            label="Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="wedding"
          />
          <Textarea
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short category summary..."
          />
          <Toggle
            checked={isActive}
            onChange={setIsActive}
            label="Active"
            description="Visible on public portfolio filters."
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={deleteTarget?.projectCount > 0 ? 'Category in use' : 'Delete category?'}
        description={
          deleteTarget?.projectCount > 0
            ? `"${deleteTarget.name}" is used by ${deleteTarget.projectCount} sample project(s). Reassign projects before deleting.`
            : `Remove "${deleteTarget?.name}" from this preview list?`
        }
        confirmLabel={deleteTarget?.projectCount > 0 ? 'Acknowledge' : 'Remove'}
        variant={deleteTarget?.projectCount > 0 ? 'primary' : 'danger'}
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
