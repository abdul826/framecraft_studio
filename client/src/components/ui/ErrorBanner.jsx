import { AlertCircle, X } from 'lucide-react';
import { Button } from './Button.jsx';

export function ErrorBanner({
  title = 'Something went wrong',
  message,
  onRetry,
  onDismiss,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col gap-3 rounded-md border border-error/40 bg-error/10 p-4 text-light-on-surface sm:flex-row sm:items-start sm:justify-between dark:text-dark-on-surface ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
        <div className="min-w-0">
          {title && <p className="font-label text-sm font-medium">{title}</p>}
          {message && (
            <p className="mt-0.5 text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {message}
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface dark:focus-visible:outline-dark-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
