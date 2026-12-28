import { Camera, Link2, PlayCircle, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BackendNotice } from '../../components/admin/BackendNotice.jsx';
import { MediaUploadZone } from '../../components/admin/MediaUploadZone.jsx';
import { Badge, Button, ConfirmDialog, EmptyState, Toast } from '../../components/ui/index.js';
import { sampleMediaLibrary } from '../../data/siteData.js';

const FILTERS = ['all', 'image', 'video', 'referenced'];

export function AdminMediaPage() {
  const [items, setItems] = useState(sampleMediaLibrary);
  const [filter, setFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    if (filter === 'referenced') return items.filter((i) => i.referencedBy.length > 0);
    return items.filter((i) => i.type === filter);
  }, [filter, items]);

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.referencedBy.length > 0) {
      setToast({
        id: Date.now(),
        variant: 'warning',
        title: 'Referenced media protected',
        message: `"${deleteTarget.filename}" is used by: ${deleteTarget.referencedBy.join(', ')}. Replace references before deleting.`,
      });
      setDeleteTarget(null);
      return;
    }

    setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    setToast({
      id: Date.now(),
      variant: 'info',
      title: 'Removed locally',
      message: `"${deleteTarget.filename}" removed from UI preview only.`,
    });
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <BackendNotice message="Cloud media storage (e.g., Cloudinary) is not connected yet. Upload zone performs local file-type validation only; no files are uploaded remotely." />

      <MediaUploadZone />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter media library">
          {FILTERS.map((key) => {
            const active = key === filter;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-label text-xs font-medium capitalize transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : 'border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary dark:border-dark-outline-variant dark:text-dark-on-surface-variant dark:hover:border-dark-primary'
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {filtered.length} assets
        </span>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matching media files" description="Try another filter." />
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => {
            const isReferenced = item.referencedBy.length > 0;
            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-dark-surface/85 px-2 py-0.5 text-[11px] font-medium text-dark-on-surface">
                    {item.type === 'video' ? (
                      <PlayCircle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Camera className="h-3 w-3" aria-hidden="true" />
                    )}
                    {item.type}
                  </span>
                  {isReferenced && (
                    <span
                      title={`Referenced by: ${item.referencedBy.join(', ')}`}
                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-dark-primary px-2 py-0.5 text-[11px] font-medium text-dark-on-primary"
                    >
                      <Link2 className="h-3 w-3" aria-hidden="true" />
                      In use
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                  <div>
                    <p className="truncate font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface">
                      {item.filename}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.dimensions} • {item.fileSizeLabel}
                    </p>
                    {isReferenced && (
                      <Badge variant="outline" className="mt-2">
                        {item.referencedBy.length} reference{item.referencedBy.length > 1 ? 's' : ''}
                      </Badge>
                    )}
                  </div>

                  <div className="flex justify-end pt-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${item.filename}`}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title={deleteTarget?.referencedBy?.length ? 'Referenced media warning' : 'Delete media file?'}
        description={
          deleteTarget?.referencedBy?.length
            ? `"${deleteTarget.filename}" is currently referenced by: ${deleteTarget.referencedBy.join(', ')}. Deletion is blocked until references are replaced.`
            : `Remove "${deleteTarget?.filename}" from this preview library?`
        }
        confirmLabel={deleteTarget?.referencedBy?.length ? 'Acknowledge' : 'Remove'}
        variant={deleteTarget?.referencedBy?.length ? 'primary' : 'danger'}
      />

      {toast && (
        <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
          <Toast
            key={toast.id}
            variant={toast.variant}
            title={toast.title}
            message={toast.message}
            duration={4500}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
}
