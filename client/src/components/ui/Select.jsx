import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

export function Select({
  label,
  id,
  hint,
  error,
  options = [],
  className = '',
  selectClassName = '',
  required = false,
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="font-label text-xs font-medium tracking-wide text-light-on-surface dark:text-dark-on-surface"
        >
          {label}
          {required && (
            <span className="ml-0.5 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full appearance-none rounded border bg-light-surface py-2.5 pl-3.5 pr-10 font-body text-sm text-light-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-primary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-dark-surface dark:text-dark-on-surface dark:focus-visible:outline-dark-primary ${
            error
              ? 'border-error'
              : 'border-light-outline-variant hover:border-light-outline dark:border-dark-outline-variant dark:hover:border-dark-outline'
          } ${selectClassName}`}
          {...props}
        >
          {children ??
            options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p id={errorId} className="text-xs text-error">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {hint}
        </p>
      )}
    </div>
  );
}
