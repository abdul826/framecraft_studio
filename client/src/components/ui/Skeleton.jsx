export function Skeleton({ className = '', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-sm bg-light-surface-container-high dark:bg-dark-surface-container-high ${className}`}
      {...props}
    />
  );
}
