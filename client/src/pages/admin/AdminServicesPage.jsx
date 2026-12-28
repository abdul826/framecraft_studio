import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { Badge, Button, ConfirmDialog, ErrorBanner, Input, Select, Skeleton, Textarea, Toggle } from '../../components/ui/index.js';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../store/api/baseApi.js';
import { useGetAdminCategoriesQuery } from '../../store/api/categoryApi.js';
import {
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useGetAdminServicesQuery,
  useUpdateServiceMutation,
} from '../../store/api/serviceApi.js';

const NEW_SERVICE = 'new';

function ServiceForm({ service, categories, onSaved, onToast }) {
  const isNew = !service;
  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();
  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();
  const [name, setName] = useState(service?.name ?? '');
  const [summary, setSummary] = useState(service?.summary ?? '');
  const [description, setDescription] = useState(service?.description ?? '');
  const [relatedCategoryId, setRelatedCategoryId] = useState(service?.relatedCategoryIds?.[0] ?? '');
  const [coverImage, setCoverImage] = useState(mediaToUi(service?.coverImage));
  const [isActive, setIsActive] = useState(service?.isActive ?? true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = 'Service name is required.';
    if (!summary.trim()) nextErrors.summary = 'A short summary is required.';
    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    const body = {
      name: name.trim(),
      summary: summary.trim(),
      description,
      relatedCategoryIds: relatedCategoryId ? [relatedCategoryId] : [],
      coverMediaId: coverImage?.id ?? null,
      isActive,
    };

    try {
      const saved = isNew
        ? await createService(body).unwrap()
        : await updateService({ id: service.id, ...body }).unwrap();
      onToast(makeToast('success', isNew ? 'Service created' : 'Service saved'));
      onSaved(saved);
    } catch (err) {
      setErrors({ name: getApiFieldErrors(err).name, summary: getApiFieldErrors(err).summary });
      setFormError(getApiErrorMessage(err, 'Could not save the service.'));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container"
    >
      <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
        {isNew ? 'New Service' : 'Edit Service'}
      </h2>

      {formError && <ErrorBanner title="Could not save service" message={formError} onDismiss={() => setFormError('')} />}

      <div className="flex items-center gap-3">
        {coverImage && (
          <img src={mediaThumb(coverImage)} alt={name} className="h-16 w-24 shrink-0 rounded-sm object-cover" />
        )}
        <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
          {coverImage ? 'Change Cover' : 'Choose Cover'}
        </Button>
        {coverImage && (
          <Button variant="ghost" size="sm" onClick={() => setCoverImage(null)}>
            Remove
          </Button>
        )}
      </div>

      <Input label="Service Name" required value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />

      <Select
        label="Related Category"
        value={relatedCategoryId}
        onChange={(e) => setRelatedCategoryId(e.target.value)}
        options={[{ value: '', label: 'None' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
      />

      <Textarea
        label="Short Summary"
        required
        rows={3}
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
        error={errors.summary}
        placeholder="Shown on service cards (no fixed pricing)."
      />

      <Textarea
        label="Full Description"
        rows={4}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional extra detail."
      />

      <Toggle checked={isActive} onChange={setIsActive} label="Active Service" description="Shown on the public Services page." />

      <Button type="submit" disabled={isCreating || isUpdating}>
        {isCreating || isUpdating ? 'Saving…' : isNew ? 'Create Service' : 'Save Changes'}
      </Button>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={coverImage?.id}
        type="image"
        title="Select Service Cover"
        onSelect={setCoverImage}
      />
    </form>
  );
}

export function AdminServicesPage() {
  const { data, isLoading, isError, error, refetch } = useGetAdminServicesQuery();
  const categoriesQuery = useGetAdminCategoriesQuery();
  const [updateService] = useUpdateServiceMutation();
  const [deleteService, { isLoading: isDeleting }] = useDeleteServiceMutation();

  const services = data ?? [];
  const [selectedId, setSelectedId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const selected = services.find((s) => s.id === selectedId) ?? null;
  const showForm = selectedId === NEW_SERVICE || selected;

  const moveService = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= services.length) return;
    const ordered = [...services];
    [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
    const changes = ordered.map((svc, i) => ({ svc, i })).filter(({ svc, i }) => svc.sortOrder !== i);
    try {
      await Promise.all(changes.map(({ svc, i }) => updateService({ id: svc.id, sortOrder: i }).unwrap()));
    } catch (err) {
      setToast(makeToast('error', 'Could not reorder services', getApiErrorMessage(err)));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteService(deleteTarget.id).unwrap();
      if (selectedId === deleteTarget.id) setSelectedId(null);
      setToast(makeToast('success', 'Service deleted', `"${deleteTarget.name}" was removed.`));
    } catch (err) {
      setToast(makeToast('error', 'Could not delete service', getApiErrorMessage(err)));
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        {/* Listing Column */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Services
            </h2>
            <Button size="sm" onClick={() => setSelectedId(NEW_SERVICE)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Service
            </Button>
          </div>

          {isError && <ErrorBanner title="Could not load services" message={getApiErrorMessage(error)} onRetry={refetch} />}

          {isLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : services.length === 0 && !isError ? (
            <p className="rounded-md border border-dashed border-light-outline-variant p-8 text-center text-sm text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              No services yet. Add your first service.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {services.map((svc, idx) => {
                const active = svc.id === selectedId;
                return (
                  <li
                    key={svc.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-md border p-3 transition-colors sm:flex-nowrap ${
                      active
                        ? 'border-light-primary bg-light-primary-container/25 dark:border-dark-primary dark:bg-dark-primary-container/25'
                        : 'border-light-outline-variant bg-light-surface-container hover:border-light-primary/60 dark:border-dark-outline-variant dark:bg-dark-surface-container dark:hover:border-dark-primary/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(svc.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      {svc.coverImage && (
                        <img
                          src={svc.coverImage.thumbnailUrl || svc.coverImage.url}
                          alt=""
                          className="h-12 w-16 shrink-0 rounded-sm object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-light-on-surface dark:text-dark-on-surface">{svc.name}</p>
                        <Badge variant={svc.isActive ? 'success' : 'default'} className="mt-1">
                          {svc.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Move ${svc.name} up`} disabled={idx === 0} onClick={() => moveService(idx, -1)}>
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Move ${svc.name} down`}
                        disabled={idx === services.length - 1}
                        onClick={() => moveService(idx, 1)}
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${svc.name}`} onClick={() => setDeleteTarget(svc)}>
                        <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Editor Panel */}
        <div className="lg:col-span-5">
          {showForm ? (
            <ServiceForm
              key={selectedId}
              service={selected}
              categories={categoriesQuery.data ?? []}
              onToast={setToast}
              onSaved={(saved) => setSelectedId(saved.id)}
            />
          ) : (
            <div className="rounded-md border border-dashed border-light-outline-variant p-8 text-center text-sm text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              Select a service from the list to edit it, or add a new one.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        title="Delete service?"
        description={`"${deleteTarget?.name}" will be permanently deleted.`}
        confirmLabel="Delete"
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
