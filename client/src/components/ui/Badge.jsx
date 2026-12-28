const VARIANT_CLASSES = {
  default:
    'border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant',
  primary:
    'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container',
  success: 'bg-success text-on-success',
  warning: 'bg-warning text-on-warning',
  error: 'bg-error text-on-error',
  outline:
    'border border-light-primary/60 bg-transparent text-light-primary dark:border-dark-primary/60 dark:text-dark-primary',
};

export function Badge({ variant = 'default', className = '', children, ...props }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-xs font-medium tracking-wide ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
