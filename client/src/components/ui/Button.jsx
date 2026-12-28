const VARIANT_CLASSES = {
  primary:
    'bg-light-primary text-light-on-primary hover:opacity-90 dark:bg-dark-primary dark:text-dark-on-primary',
  secondary:
    'border border-light-outline-variant bg-light-surface-container text-light-on-surface hover:border-light-primary hover:text-light-primary dark:border-dark-outline-variant dark:bg-dark-surface-container dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary',
  outline:
    'border border-light-outline bg-transparent text-light-on-surface hover:border-light-primary hover:text-light-primary dark:border-dark-outline dark:text-dark-on-surface dark:hover:border-dark-primary dark:hover:text-dark-primary',
  ghost:
    'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container-high hover:text-light-on-surface dark:text-dark-on-surface-variant dark:hover:bg-dark-surface-container-high dark:hover:text-dark-on-surface',
  danger:
    'bg-error text-on-error hover:opacity-90',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2',
  icon: 'h-10 w-10 p-0',
};

export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type,
  children,
  ...props
}) {
  const isButton = Component === 'button';

  return (
    <Component
      type={isButton ? (type ?? 'button') : undefined}
      disabled={isButton ? disabled : undefined}
      aria-disabled={!isButton && disabled ? true : undefined}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded font-label font-medium transition-colors transition-opacity duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:outline-dark-primary ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
