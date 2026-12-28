import { CheckCircle2, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { uploadToCloudinary } from '../../lib/uploadMedia.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import { useAuthorizeUploadMutation, useCompleteUploadMutation } from '../../store/api/mediaApi.js';
import { Button, ErrorBanner } from '../ui/index.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
const MAX_QUEUE = 10;

let nextId = 0;

// Signed direct-to-Cloudinary uploads: authorize (API) -> upload with progress (Cloudinary) -> complete (API).
export function MediaUploadZone({ onUploaded }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [error, setError] = useState('');
  const [authorizeUpload] = useAuthorizeUploadMutation();
  const [completeUpload] = useCompleteUploadMutation();

  const patch = (id, changes) => setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, ...changes } : u)));

  const runUpload = async (item) => {
    patch(item.id, { status: 'uploading', progress: 0, message: '' });
    try {
      const { file } = item;
      const resourceType = file.type.startsWith('video/') ? 'video' : 'image';
      const auth = await authorizeUpload({
        resourceType,
        mimeType: file.type,
        bytes: file.size,
        filename: file.name,
      }).unwrap();
      const uploaded = await uploadToCloudinary(auth, file, (progress) => patch(item.id, { progress }));
      patch(item.id, { progress: 100, status: 'finalizing' });
      const media = await completeUpload({ publicId: uploaded.public_id, resourceType }).unwrap();
      patch(item.id, { status: 'done' });
      onUploaded?.(media);
    } catch (err) {
      patch(item.id, {
        status: 'error',
        message: err?.status ? getApiErrorMessage(err, 'Upload failed.') : err?.message || 'Upload failed.',
      });
    }
  };

  const handleFiles = (fileList) => {
    setError('');
    const incoming = Array.from(fileList ?? []);
    if (incoming.length === 0) return;

    const invalid = incoming.filter((f) => !ALLOWED_TYPES.includes(f.type));
    if (invalid.length > 0) {
      setError(`Unsupported file type: ${invalid.map((f) => f.name).join(', ')}. Allowed: JPG, PNG, WebP, MP4, WebM.`);
    }

    const accepted = incoming
      .filter((f) => ALLOWED_TYPES.includes(f.type))
      .slice(0, MAX_QUEUE)
      .map((file) => ({ id: ++nextId, file, progress: 0, status: 'queued', message: '' }));
    if (accepted.length === 0) return;

    setUploads((prev) => [...accepted, ...prev].slice(0, 20));
    // Upload sequentially to keep bandwidth predictable and progress readable.
    accepted.reduce((chain, item) => chain.then(() => runUpload(item)), Promise.resolve());
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center gap-3 rounded-md border border-dashed p-8 text-center transition-colors duration-150 ${
          dragging
            ? 'border-light-primary bg-light-primary-container/20 dark:border-dark-primary dark:bg-dark-primary-container/20'
            : 'border-light-outline bg-light-surface-container dark:border-dark-outline dark:bg-dark-surface-container'
        }`}
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-light-primary dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-primary">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-label text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
            Drag &amp; drop photos or videos here
          </p>
          <p className="mt-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            JPG, PNG, WebP, MP4, or WebM. Files upload securely to the studio media library.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ALLOWED_TYPES.join(',')}
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()}>
          Choose Files
        </Button>
      </div>

      {error && <ErrorBanner title="Invalid file selected" message={error} onDismiss={() => setError('')} />}

      {uploads.length > 0 && (
        <div className="flex flex-col gap-2 rounded-md border border-light-outline-variant bg-light-surface-container p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <p className="font-label text-xs font-medium uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Uploads
          </p>
          {uploads.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-1.5 rounded border border-light-outline-variant bg-light-surface p-3 dark:border-dark-outline-variant dark:bg-dark-surface"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-mono text-light-on-surface dark:text-dark-on-surface">{item.file.name}</span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {(item.file.size / 1024 / 1024).toFixed(1)} MB
                  </span>
                  {item.status === 'done' && <CheckCircle2 className="h-4 w-4 text-success" aria-label="Uploaded" />}
                  {(item.status === 'done' || item.status === 'error') && (
                    <button
                      type="button"
                      aria-label={`Dismiss ${item.file.name}`}
                      onClick={() => setUploads((prev) => prev.filter((u) => u.id !== item.id))}
                      className="cursor-pointer text-light-on-surface-variant hover:text-error dark:text-dark-on-surface-variant"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.progress}
                aria-label={`Upload progress for ${item.file.name}`}
                className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-150 ${
                    item.status === 'error' ? 'bg-error' : 'bg-light-primary dark:bg-dark-primary'
                  }`}
                  style={{ width: `${item.status === 'error' ? 100 : item.progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-[11px] ${
                    item.status === 'error' ? 'text-error' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {item.status === 'queued' && 'Waiting…'}
                  {item.status === 'uploading' && `Uploading ${item.progress}%`}
                  {item.status === 'finalizing' && 'Verifying upload…'}
                  {item.status === 'done' && 'Uploaded'}
                  {item.status === 'error' && item.message}
                </p>
                {item.status === 'error' && (
                  <Button variant="ghost" size="sm" onClick={() => runUpload(item)}>
                    Retry
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
