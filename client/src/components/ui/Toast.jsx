import { useEffect, useRef } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const VARIANT_CONFIG = {
  success: {
    icon: CheckCircle2,
    borderClass: 'border-success/60',
    iconClass: 'text-success',
    role: 'status',
  },
  warning: {
    icon: AlertTriangle,
    borderClass: 'border-warning/60',
    iconClass: 'text-warning',
    role: 'status',
  },
  error: {
    icon: AlertCircle,
    borderClass: 'border-error/60',
    iconClass: 'text-error',
    role: 'alert',
  },
  info: {
    icon: Info,
    borderClass: 'border-light-primary/60 dark:border-dark-primary/60',
    iconClass: 'text-light-primary dark:text-dark-primary',
    role: 'status',
  },
};

export function Toast({
  variant = 'info',
  title,
  message,
  onClose,
  duration = 0,
  className = '',
}) {
  const config = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.info;
  const Icon = config.icon;
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!duration || !onCloseRef.current) return undefined;
    const timer = window.setTimeout(() => onCloseRef.current?.(), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <div
      role={config.role}
      aria-live={config.role === 'alert' ? 'assertive' : 'polite'}
      className={`flex w-full max-w-sm items-start gap-3 rounded-md border bg-light-surface p-4 text-light-on-surface shadow-lg dark:bg-dark-surface-container-high dark:text-dark-on-surface ${config.borderClass} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${config.iconClass}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-label text-sm font-medium">{title}</p>}
        {message && (
          <p className="mt-0.5 text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {message}
          </p>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-light-on-surface-variant hover:text-light-on-surface focus-visible:outline-2 focus-visible:outline-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-on-surface dark:focus-visible:outline-dark-primary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
