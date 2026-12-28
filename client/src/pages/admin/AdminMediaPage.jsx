import { Camera, Link2, Pencil, PlayCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AdminToast, makeToast } from '../../components/admin/AdminToast.jsx';
import { MediaUploadZone } from '../../components/admin/MediaUploadZone.jsx';
import { Badge, Button, ConfirmDialog, EmptyState, ErrorBanner, Input, Modal, Skeleton } from '../../components/ui/index.js';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import {
  useDeleteMediaMutation,
  useGetMediaListQuery,
  useUpdateMediaMutation,
} from '../../store/api/mediaApi.js';

const FILTERS = ['all', 'image', 'video'];
const PAGE_SIZE = 24;

function formatSize(bytes) {
  if (!bytes) return '';
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function AdminMediaPage() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetMediaListQuery({
    page,
    limit: PAGE_SIZE,
    ...(filter !== 'all' ? { type: filter } : {}),
  });
  const [deleteMedia, { isLoading: isDeleting }] = useDeleteMediaMutation();
  const [updateMedia, { isLoading: isSaving }] = useUpdateMediaMutation();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [altText, setAltText] = useState('');
  const [caption, setCaption] = useState('');
  const [toast, setToast] = useState(null);

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  const openEdit = (item) => {
    setEditTarget(item);
    setAltText(item.altText || '');
    setCaption(item.caption || '');
  };

  const saveDetails = async () => {
    try {
      await updateMedia({ id: editTarget.id, altText, caption }).unwrap();
      setToast(makeToast('success', 'Media details saved'));
      setEditTarget(null);
    } catch (err) {
      setToast(makeToast('error', 'Could not save details', getApiErrorMessage(err)));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMedia(deleteTarget.id).unwrap();
      setToast(makeToast('success', 'Media deleted'));
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
    } catch (err) {
      setToast(makeToast('error', 'Could not delete media', getApiErrorMessage(err)));
    } finally {
      setDeleteTarget(null);
    }
  };

  const inUse = deleteTarget?.usageCount > 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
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
                onClick={() => {
                  setFilter(key);
                  setPage(1);
                }}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-label text-xs font-medium capitalize transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : 'border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary dark:border-dark-outline-variant dark:text-dark-on-surface-variant dark:hover:border-dark-primary'
                }`}
              >
                {key === 'all' ? 'All' : `${key}s`}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {pagination?.total ?? 0} assets
        </span>
      </div>

      {isError && <ErrorBanner title="Could not load media" message={getApiErrorMessage(error)} onRetry={refetch} />}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full" />
          ))}
        </div>
      ) : items.length === 0 && !isError ? (
        <EmptyState
          title="No media yet"
          description={filter === 'all' ? 'Upload your first photo or video above.' : 'No assets match this filter.'}
        />
      ) : (
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {items.map((raw) => {
            const item = { ...mediaToUi(raw), ...raw };
            const isUsed = raw.usageCount > 0;
            return (
              <article
                key={raw.id}
                className="flex flex-col overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container dark:border-dark-outline-variant dark:bg-dark-surface-container"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-light-surface-container-high dark:bg-dark-surface-container-high">
                  <img src={mediaThumb(mediaToUi(raw))} alt={raw.altText} loading="lazy" className="h-full w-full object-cover" />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-dark-surface/85 px-2 py-0.5 text-[11px] font-medium text-dark-on-surface">
                    {raw.type === 'video' ? <PlayCircle className="h-3 w-3" aria-hidden="true" /> : <Camera className="h-3 w-3" aria-hidden="true" />}
                    {raw.type}
                  </span>
                  {isUsed && (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-dark-primary px-2 py-0.5 text-[11px] font-medium text-dark-on-primary">
                      <Link2 className="h-3 w-3" aria-hidden="true" />
                      In use
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                  <div>
                    <p className="truncate text-xs text-light-on-surface dark:text-dark-on-surface">
                      {raw.altText || <span className="italic text-light-on-surface-variant dark:text-dark-on-surface-variant">No alt text</span>}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {raw.width && raw.height ? `${raw.width}×${raw.height} • ` : ''}
                      {formatSize(raw.bytes)}
                    </p>
                    {isUsed && (
                      <Badge variant="outline" className="mt-2">
                        {raw.usageCount} reference{raw.usageCount > 1 ? 's' : ''}
                      </Badge>
                    )}
                  </div>

                  <div className="flex justify-end gap-1 pt-1">
                    <Button variant="ghost" size="icon" aria-label="Edit media details" onClick={() => openEdit(item)}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Delete media" onClick={() => setDeleteTarget(raw)}>
                      <Trash2 className="h-4 w-4 text-error" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page <= 1 || isFetching} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= pagination.totalPages || isFetching}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={editTarget !== null}
        onClose={() => setEditTarget(null)}
        title="Media Details"
        description="Alt text describes the image for screen readers and search engines."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button onClick={saveDetails} disabled={isSaving}>
              {isSaving ? 'Saving…' : 'Save'}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Input label="Alt Text" value={altText} maxLength={250} onChange={(e) => setAltText(e.target.value)} />
          <Input label="Caption" value={caption} maxLength={400} onChange={(e) => setCaption(e.target.value)} />
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={inUse ? () => setDeleteTarget(null) : confirmDelete}
        isLoading={isDeleting}
        title={inUse ? 'Media is in use' : 'Delete media file?'}
        description={
          inUse
            ? `This asset is referenced ${deleteTarget.usageCount} time(s) by projects, services or site settings. Replace those references before deleting it.`
            : 'This permanently removes the file from the media library and cloud storage.'
        }
        confirmLabel={inUse ? 'OK' : 'Delete'}
        variant={inUse ? 'primary' : 'danger'}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
