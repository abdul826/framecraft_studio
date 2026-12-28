import { Toast } from '../ui/index.js';

// Fixed-position toast used by admin pages: `toast` is `{ id, variant, title, message }` or null.
export function AdminToast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
      <Toast
        key={toast.id}
        variant={toast.variant}
        title={toast.title}
        message={toast.message}
        duration={toast.variant === 'error' ? 8000 : 4000}
        onClose={onClose}
      />
    </div>
  );
}

let nextToastId = 0;
export const makeToast = (variant, title, message) => ({ id: ++nextToastId, variant, title, message });
