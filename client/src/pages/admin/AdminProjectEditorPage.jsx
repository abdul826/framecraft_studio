import { useLocation, useParams } from 'react-router-dom';
import { ProjectEditorForm } from '../../components/admin/ProjectEditorForm.jsx';
import { EmptyState, ErrorBanner, Skeleton } from '../../components/ui/index.js';
import { getApiErrorMessage } from '../../store/api/baseApi.js';
import { useGetAdminProjectQuery } from '../../store/api/projectApi.js';

function EditProject({ id }) {
  const { state } = useLocation();
  const { data, isLoading, isError, error, refetch } = useGetAdminProjectQuery(id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-gutter-md">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError && error?.status === 404) {
    return (
      <EmptyState title="Project not found" description="This project may have been deleted. Select one from the Projects list." />
    );
  }

  if (isError) {
    return <ErrorBanner title="Could not load project" message={getApiErrorMessage(error)} onRetry={refetch} />;
  }

  return (
    <>
      {state?.created && (
        <p role="status" className="rounded border border-success/40 bg-success/10 px-4 py-2 text-sm text-light-on-surface dark:text-dark-on-surface">
          Project created. You can keep editing, add media, or publish it.
        </p>
      )}
      <ProjectEditorForm key={data.id} project={data} mode="edit" />
    </>
  );
}

export function AdminProjectEditorPage({ mode = 'create' }) {
  const { id } = useParams();

  return (
    <div className="flex flex-col gap-gutter-lg">
      {mode === 'edit' ? <EditProject id={id} /> : <ProjectEditorForm mode="create" />}
    </div>
  );
}
