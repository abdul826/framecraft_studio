import { Info } from 'lucide-react';

export function BackendNotice({
  message = 'Frontend UI preview only — changes update local component state and are not persisted. Real authentication, uploads, and CRUD will connect during Express/MongoDB backend integration.',
  className = '',
}) {
  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-md border border-light-outline-variant bg-light-surface-container px-4 py-3 text-xs leading-relaxed text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant ${className}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
