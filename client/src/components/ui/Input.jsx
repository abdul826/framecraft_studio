import { useId } from 'react';

export function Input({
  label,
  id,
  hint,
  error,
  leftIcon = null,
  className = '',
  inputClassName = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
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
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full rounded border bg-light-surface px-3.5 py-2.5 font-body text-sm text-light-on-surface placeholder:text-light-on-surface-variant/70 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-primary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-dark-surface dark:text-dark-on-surface dark:placeholder:text-dark-on-surface-variant/70 dark:focus-visible:outline-dark-primary ${
            leftIcon ? 'pl-10' : ''
          } ${
            error
              ? 'border-error'
              : 'border-light-outline-variant hover:border-light-outline dark:border-dark-outline-variant dark:hover:border-dark-outline'
          } ${inputClassName}`}
          {...props}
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
