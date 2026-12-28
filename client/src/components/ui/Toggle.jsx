import { useId } from 'react';

export function Toggle({
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
  id,
  className = '',
}) {
  const generatedId = useId();
  const toggleId = id ?? generatedId;

  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      {(label || description) && (
        <div className="flex flex-col gap-0.5">
          {label && (
            <label
              htmlFor={toggleId}
              className="cursor-pointer font-label text-sm font-medium text-light-on-surface dark:text-dark-on-surface"
            >
              {label}
            </label>
          )}
          {description && (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {description}
            </p>
          )}
        </div>
      )}
      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:outline-dark-primary ${
          checked
            ? 'border-light-primary bg-light-primary dark:border-dark-primary dark:bg-dark-primary'
            : 'border-light-outline bg-light-surface-container-high dark:border-dark-outline dark:bg-dark-surface-container-high'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 rounded-full bg-light-surface transition-transform duration-150 dark:bg-dark-surface ${
            checked ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
