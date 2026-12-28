import { ArrowDown, ArrowUp, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdminDataTable } from '../../components/admin/AdminDataTable.jsx';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { Badge, Button, ConfirmDialog, ErrorBanner, Input, Modal, Textarea, Toggle } from '../../components/ui/index.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetAdminCategoriesQuery,
  useUpdateCategoryMutation,
} from '../../store/api/categoryApi.js';

export function AdminCategoriesPage() {
  const { data, isLoading, isError, error, refetch } = useGetAdminCategoriesQuery();
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();

  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const categories = useMemo(() => data ?? [], [data]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((c) => !q || c.name.toLowerCase().includes(q) || c.slug.includes(q));
  }, [categories, query]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setDescription('');
    setIsActive(true);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? '');
    setIsActive(cat.isActive);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const saveCategory = async (e) => {
    e?.preventDefault();
    if (!name.trim()) {
      setFieldErrors({ name: 'Category name is required.' });
      return;
    }
    setFieldErrors({});
    setFormError('');

    const body = {
      name: name.trim(),
      description,
      isActive,
      ...(slug.trim() ? { slug: slug.trim() } : {}),
    };

    try {
      if (editing) {
        await updateCategory({ id: editing.id, ...body }).unwrap();
      } else {
        await createCategory({ ...body, sortOrder: categories.length }).unwrap();
      }
      setModalOpen(false);
      setToast(makeToast('success', editing ? 'Category updated' : 'Category created'));
    } catch (err) {
      setFieldErrors(getApiFieldErrors(err));
      setFormError(getApiErrorMessage(err, 'Could not save the category.'));
    }
  };

  const moveCategory = async (id, dir) => {
    const ordered = [...categories];
    const idx = ordered.findIndex((c) => c.id === id);
    const target = idx + dir;
    if (target < 0 || target >= ordered.length) return;
    [ordered[idx], ordered[target]] = [ordered[target], ordered[idx]];

    const changes = ordered
      .map((cat, index) => ({ cat, index }))
      .filter(({ cat, index }) => cat.sortOrder !== index);
    try {
      await Promise.all(changes.map(({ cat, index }) => updateCategory({ id: cat.id, sortOrder: index }).unwrap()));
    } catch (err) {
      setToast(makeToast('error', 'Could not reorder categories', getApiErrorMessage(err)));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id).unwrap();
      setToast(makeToast('success', 'Category deleted', `"${deleteTarget.name}" was removed.`));
    } catch (err) {
      setToast(makeToast('error', 'Could not delete category', getApiErrorMessage(err)));
    } finally {
      setDeleteTarget(null);
    }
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
    { key: 'projectCount', label: 'Projects', cellClassName: 'font-mono text-xs' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <Badge variant={row.isActive ? 'success' : 'default'}>{row.isActive ? 'Active' : 'Inactive'}</Badge>,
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

  const inUse = deleteTarget?.projectCount > 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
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

      {isError && <ErrorBanner title="Could not load categories" message={getApiErrorMessage(error)} onRetry={refetch} />}

      <AdminDataTable
        columns={columns}
        rows={filtered}
        isLoading={isLoading}
        emptyTitle={query ? 'No matching categories' : 'No categories yet'}
        emptyDescription={query ? 'Try another search term.' : 'Add a category such as Wedding or Portraits to organise projects.'}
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
            <Button onClick={saveCategory} disabled={isCreating || isUpdating}>
              {isCreating || isUpdating ? 'Saving…' : editing ? 'Update' : 'Create'}
            </Button>
          </>
        }
      >
        <form onSubmit={saveCategory} className="flex flex-col gap-4">
          {formError && !fieldErrors.name && !fieldErrors.slug && <ErrorBanner title="Could not save" message={formError} />}
          <Input
            label="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={fieldErrors.name}
            placeholder="e.g., Wedding"
          />
          <Input
            label="Slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            error={fieldErrors.slug}
            placeholder="Generated from the name if left empty"
          />
          <Textarea
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short category summary..."
          />
          <Toggle checked={isActive} onChange={setIsActive} label="Active" description="Visible on public portfolio filters." />
        </form>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={inUse ? () => setDeleteTarget(null) : confirmDelete}
        isLoading={isDeleting}
        title={inUse ? 'Category in use' : 'Delete category?'}
        description={
          inUse
            ? `"${deleteTarget.name}" is used by ${deleteTarget.projectCount} project(s). Reassign or delete those projects before deleting this category.`
            : `"${deleteTarget?.name}" will be permanently deleted.`
        }
        confirmLabel={inUse ? 'OK' : 'Delete'}
        variant={inUse ? 'primary' : 'danger'}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
