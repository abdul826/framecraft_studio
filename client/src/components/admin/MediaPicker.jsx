import { Check } from 'lucide-react';
import { mockMedia } from '../../data/mockMedia.js';
import { Button, Modal } from '../ui/index.js';

export function MediaPicker({
  open,
  onClose,
  onSelect,
  selectedId = null,
  items = mockMedia,
  title = 'Select Media',
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description="Choose from deduplicated local placeholder media. Cloud CDN assets will appear here after backend integration."
      size="xl"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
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
              className={`group relative overflow-hidden rounded-sm border text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary cursor-pointer ${
                isSelected
                  ? 'border-light-primary ring-2 ring-light-primary/40 dark:border-dark-primary dark:ring-dark-primary/40'
                  : 'border-light-outline-variant hover:border-light-primary dark:border-dark-outline-variant dark:hover:border-dark-primary'
              }`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              {isSelected && (
                <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )}
              <p className="truncate bg-light-surface-container px-2 py-1.5 font-mono text-[10px] text-light-on-surface-variant dark:bg-dark-surface dark:text-dark-on-surface-variant">
                {item.filename}
              </p>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
