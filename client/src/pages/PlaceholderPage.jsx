import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea,
  Toast,
  Toggle,
} from '../components/ui/index.js';

export function PlaceholderPage({
  section = 'Public',
  title,
  description,
  backTo = null,
  backLabel = 'Go back',
  showUiPreview = false,
}) {
  const { pathname } = useLocation();
  const params = useParams();

  // Interactive preview state strictly for verifying shared UI components on `/`
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toastId, setToastId] = useState(0);
  const [toggleOn, setToggleOn] = useState(true);
  const [errorVisible, setErrorVisible] = useState(true);

  const showToast = () => setToastId((prev) => prev + 1);
  const dismissToast = () => setToastId(0);

  const paramEntries = Object.entries(params);

  return (
    <section
      className={
        section === 'Public'
          ? 'mx-auto max-w-[1280px] px-gutter-lg py-section-sm sm:px-gutter-xl md:py-section-md'
          : 'flex flex-col gap-gutter-xl'
      }
    >
      <div className="flex flex-col items-start gap-4 rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg sm:p-gutter-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary">{section} Route</Badge>
          <Badge>
            <span className="font-mono">{pathname}</span>
          </Badge>
        </div>

        <h1 className="font-headline text-3xl font-medium text-light-on-surface sm:text-4xl dark:text-dark-on-surface">
          {title}
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-light-on-surface-variant sm:text-base dark:text-dark-on-surface-variant">
          {description}
        </p>

        {paramEntries.length > 0 && (
          <div className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-xs text-light-on-surface-variant dark:border-dark-outline-variant dark:bg-dark-surface dark:text-dark-on-surface-variant">
            Route params:{' '}
            {paramEntries.map(([key, value]) => `${key}="${value}"`).join(', ')}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {backTo && (
            <Button as={Link} to={backTo} variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {backLabel}
            </Button>
          )}
          {section === 'Public' && pathname === '/' && (
            <Button as={Link} to="/admin" variant="outline">
              Preview Admin Layout
            </Button>
          )}
          {section === 'Admin' && (
            <Button as={Link} to="/admin/projects/new" size="sm">
              Test New Project Route
            </Button>
          )}
        </div>
      </div>

      {/* Compact interactive harness strictly to verify reusable UI primitives */}
      {showUiPreview && (
        <div className="mt-gutter-xl flex flex-col gap-gutter-lg rounded-md border border-light-outline-variant bg-light-surface-container p-gutter-lg sm:p-gutter-xl dark:border-dark-outline-variant dark:bg-dark-surface-container">
          <div>
            <h2 className="font-headline text-2xl font-medium text-light-on-surface dark:text-dark-on-surface">
              Shared UI Component Preview
            </h2>
            <p className="mt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Temporary verification harness for Phase 5, Step 4 primitives. Removed when full pages are implemented.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge>Default</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success">Published</Badge>
            <Badge variant="warning">Draft</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>

          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
            <Input
              label="Search Input"
              placeholder="Search projects..."
              leftIcon={<Search className="h-4 w-4" />}
              hint="Supports icons, hints, and error states."
            />
            <Select
              label="Category"
              options={[
                { value: 'wedding', label: 'Wedding' },
                { value: 'pre-wedding', label: 'Pre-Wedding' },
                { value: 'cinematography', label: 'Cinematography' },
              ]}
            />
            <div className="flex items-end pb-1">
              <Toggle
                checked={toggleOn}
                onChange={setToggleOn}
                label="Example Toggle"
                description={toggleOn ? 'State: On' : 'State: Off'}
                className="w-full"
              />
            </div>
          </div>

          <Textarea
            label="Description"
            rows={2}
            placeholder="Sample editorial notes..."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open ConfirmDialog
            </Button>
            <Button variant="outline" onClick={showToast}>
              Show Toast
            </Button>
          </div>

          {toastId > 0 && (
            <div className="fixed right-4 bottom-4 z-50 w-[calc(100%-2rem)] max-w-sm sm:right-6 sm:bottom-6">
              <Toast
                key={toastId}
                variant="success"
                title="Preferences saved"
                message="Sample toast notification demonstrating Light/Dark contrast and dismiss button."
                duration={4000}
                onClose={dismissToast}
              />
            </div>
          )}

          {errorVisible && (
            <ErrorBanner
              title="Sample error banner"
              message="Placeholder error message with retry and dismiss actions."
              onRetry={() => setErrorVisible(true)}
              onDismiss={() => setErrorVisible(false)}
            />
          )}

          <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
            <EmptyState
              title="Empty state preview"
              description="Displays when a category, search filter, or list has no matching records."
            />
            <div className="flex flex-col justify-center gap-3 rounded-md border border-light-outline-variant bg-light-surface p-6 dark:border-dark-outline-variant dark:bg-dark-surface">
              <span className="font-label text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Skeleton preview
              </span>
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>

          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Sample Modal"
            description="Press Escape, click outside, or use the close button to dismiss."
            footer={
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Close
              </Button>
            }
          >
            <p className="text-sm leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Reusable modal dialog wired with accessible ARIA attributes, scroll lock, and focus restoration.
            </p>
          </Modal>

          <ConfirmDialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            onConfirm={() => setConfirmOpen(false)}
            title="Delete item?"
            description="Sample destructive confirmation dialog. No data is modified in this step."
            confirmLabel="Confirm"
          />
        </div>
      )}
    </section>
  );
}
