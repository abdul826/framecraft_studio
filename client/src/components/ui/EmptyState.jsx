import { Inbox } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  action = null,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-md border border-dashed border-light-outline-variant bg-light-surface-container px-6 py-12 text-center dark:border-dark-outline-variant dark:bg-dark-surface-container ${className}`}
    >
      <span
        className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface-variant"
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="font-headline text-xl font-medium text-light-on-surface dark:text-dark-on-surface">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
