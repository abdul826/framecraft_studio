import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { MediaPicker } from '../../components/admin/MediaPicker.jsx';
import { Badge, Button, ConfirmDialog, Input, Select, Textarea, Toast, Toggle } from '../../components/ui/index.js';
import { mockMedia } from '../../data/mockMedia.js';
import { sampleCategories, sampleServices } from '../../data/siteData.js';

export function AdminServicesPage() {
  const [services, setServices] = useState(sampleServices);
  const [selectedId, setSelectedId] = useState(sampleServices[0]?.id ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const selected = services.find((s) => s.id === selectedId) ?? null;

  const updateSelected = (patch) => {
    if (!selected) return;
    setServices((prev) => prev.map((s) => (s.id === selected.id ? { ...s, ...patch } : s)));
  };

  const addService = () => {
    const newSvc = {
      id: `svc-${Date.now()}`,
      name: 'New Service',
      slug: `new-service-${services.length + 1}`,
      summary: '',
      relatedCategorySlug: 'wedding',
      coverImage: mockMedia[0],
      sortOrder: services.length + 1,
      isActive: false,
    };
    setServices((prev) => [...prev, newSvc]);
    setSelectedId(newSvc.id);
  };

  const moveService = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= services.length) return;
    setServices((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const savePreview = (e) => {
    e.preventDefault();
    if (!selected?.name.trim()) return;
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Service updated locally',
      message: `"${selected.name}" updated in UI preview only — no database write occurred.`,
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    if (selectedId === deleteTarget.id) setSelectedId(null);
    setDeleteTarget(null);
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Removed locally',
      message: 'Service removed from preview state.',
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice message="Manage photography, cinematography, and editing services (no fixed pricing). Changes remain local until backend integration." />

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-12">
        {/* Listing Column */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Active &amp; Draft Services
            </h2>
            <Button size="sm" onClick={addService}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Service
            </Button>
          </div>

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
                        src={svc.coverImage.src}
                        alt=""
                        className="h-12 w-16 shrink-0 rounded-sm object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium text-light-on-surface dark:text-dark-on-surface">
                        {svc.name}
                      </p>
                      <Badge variant={svc.isActive ? 'success' : 'default'} className="mt-1">
                        {svc.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Move ${svc.name} up`} disabled={idx === 0} onClick={() => moveService(idx, -1)}>
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Move ${svc.name} down`} disabled={idx === services.length - 1} onClick={() => moveService(idx, 1)}>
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
        </div>

        {/* Editor Panel */}
        <div className="lg:col-span-5">
          {selected ? (
            <form
              onSubmit={savePreview}
              className="flex flex-col gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container"
            >
              <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
                Edit Service
              </h2>

              <div className="flex items-center gap-3">
                {selected.coverImage && (
                  <img
                    src={selected.coverImage.src}
                    alt={selected.name}
                    className="h-16 w-24 shrink-0 rounded-sm object-cover"
                  />
                )}
                <Button variant="secondary" size="sm" onClick={() => setPickerOpen(true)}>
                  Change Cover
                </Button>
              </div>

              <Input
                label="Service Name"
                required
                value={selected.name}
                onChange={(e) => updateSelected({ name: e.target.value })}
              />

              <Select
                label="Related Category"
                value={selected.relatedCategorySlug}
                onChange={(e) => updateSelected({ relatedCategorySlug: e.target.value })}
                options={sampleCategories.map((c) => ({ value: c.slug, label: c.name }))}
              />

              <Textarea
                label="Description"
                rows={4}
                value={selected.summary}
                onChange={(e) => updateSelected({ summary: e.target.value })}
                placeholder="Describe this service (no fixed pricing)."
              />

              <Toggle
                checked={selected.isActive}
                onChange={(val) => updateSelected({ isActive: val })}
                label="Active Service"
                description="Shown on the public Services page."
              />

              <Button type="submit">Save Changes (Preview)</Button>
            </form>
          ) : (
            <div className="rounded-md border border-dashed border-light-outline-variant p-8 text-center text-sm text-light-on-surface-variant dark:border-dark-outline-variant dark:text-dark-on-surface-variant">
              Select a service from the list to edit its details.
            </div>
          )}
        </div>
      </div>

      <MediaPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={selected?.coverImage?.id}
        onSelect={(media) => updateSelected({ coverImage: media })}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete service?"
        description={`Remove "${deleteTarget?.name}" from this preview list?`}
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
