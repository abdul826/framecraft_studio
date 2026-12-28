import { Check, Film } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mediaThumb, mediaToUi } from '../../lib/adapters.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import { useGetMediaListQuery } from '../../store/api/mediaApi.js';
import { Button, EmptyState, ErrorBanner, Modal, Skeleton } from '../ui/index.js';

const PAGE_SIZE = 24;

// Picks an asset from the Cloudinary-backed media library. `type` limits results to 'image' or 'video'.
export function MediaPicker({ open, onClose, onSelect, selectedId = null, type, title = 'Select Media' }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isFetching, isError, error, refetch } = useGetMediaListQuery(
    { page, limit: PAGE_SIZE, ...(type ? { type } : {}) },
    { skip: !open },
  );

  useEffect(() => {
    if (open) setPage(1);
  }, [open, type]);

  const items = (data?.items ?? []).map(mediaToUi);
  const pagination = data?.pagination;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description="Choose an asset from your media library. Upload new files from the Media Manager."
      size="xl"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {isError ? (
        <ErrorBanner title="Could not load media" message={getApiErrorMessage(error)} onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="aspect-[4/3] w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No media uploaded yet"
          description="Upload photos or videos in the Media Manager, then come back to select them."
          action={
            <Button as={Link} to="/admin/media" variant="secondary" onClick={onClose}>
              Open Media Manager
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect?.(item);
                    onClose?.();
                  }}
                  className={`group relative cursor-pointer overflow-hidden rounded-sm border text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${
                    isSelected
                      ? 'border-light-primary ring-2 ring-light-primary/40 dark:border-dark-primary dark:ring-dark-primary/40'
                      : 'border-light-outline-variant hover:border-light-primary dark:border-dark-outline-variant dark:hover:border-dark-primary'
                  }`}
                >
                  <img
                    src={mediaThumb(item)}
                    alt={item.alt}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {item.type === 'video' && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-dark-surface/80 px-2 py-0.5 text-[10px] text-dark-on-surface">
                      <Film className="h-3 w-3" aria-hidden="true" />
                      Video
                    </span>
                  )}
                  {isSelected && (
                    <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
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
        </>
      )}
    </Modal>
  );
}
