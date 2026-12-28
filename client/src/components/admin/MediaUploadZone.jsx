import { UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button, ErrorBanner } from '../ui/index.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];

export function MediaUploadZone({ onFilesSelected }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [error, setError] = useState('');

  const handleFiles = (fileList) => {
    setError('');
    const incoming = Array.from(fileList ?? []);
    if (incoming.length === 0) return;

    const invalid = incoming.filter((f) => f.type && !ALLOWED_TYPES.includes(f.type));
    if (invalid.length > 0) {
      setError(`Unsupported file type: ${invalid.map((f) => f.name).join(', ')}. Allowed: JPG, PNG, WebP, MP4, WebM.`);
    }

    const valid = incoming.filter((f) => !f.type || ALLOWED_TYPES.includes(f.type));
    if (valid.length > 0) {
      setSelectedFiles((prev) => [...valid, ...prev].slice(0, 6));
      onFilesSelected?.(valid);
    }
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
            JPG, PNG, WebP, MP4, or WebM. Files are validated locally only — no cloud upload is performed in this frontend phase.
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

      {error && (
        <ErrorBanner title="Invalid file selected" message={error} onDismiss={() => setError('')} />
      )}

      {selectedFiles.length > 0 && (
        <div className="flex flex-col gap-2 rounded-md border border-light-outline-variant bg-light-surface-container p-4 dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <p className="font-label text-xs font-medium uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Selected Locally (Not Uploaded)
          </p>
          {selectedFiles.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="flex flex-col gap-1.5 rounded border border-light-outline-variant bg-light-surface p-3 dark:border-dark-outline-variant dark:bg-dark-surface">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-mono text-light-on-surface dark:text-dark-on-surface">
                  {file.name}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {(file.size / 1024).toFixed(0)} KB
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setSelectedFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="cursor-pointer text-light-on-surface-variant hover:text-error dark:text-dark-on-surface-variant"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high">
                <div className="h-full w-1/3 rounded-full bg-light-primary/60 dark:bg-dark-primary/60" />
              </div>
              <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Pending backend signed upload endpoint
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
