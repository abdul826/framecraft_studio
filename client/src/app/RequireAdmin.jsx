import { Navigate, useLocation } from 'react-router-dom';
import { ErrorBanner, Skeleton } from '../components/ui/index.js';
import { getApiErrorMessage, isUnauthorized } from '../store/api/baseApi.js';
import { useGetMeQuery } from '../store/api/authApi.js';

// Server-side authorization is authoritative; this guard only decides what the SPA renders.
export function RequireAdmin({ children }) {
  const location = useLocation();
  const { isLoading, isError, error, refetch } = useGetMeQuery();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-gutter-xl" role="status" aria-label="Checking session">
        <Skeleton className="h-10 w-48" />
      </div>
    );
  }

  if (isError && isUnauthorized(error)) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-xl p-gutter-xl">
        <ErrorBanner title="Could not verify your session" message={getApiErrorMessage(error)} onRetry={refetch} />
      </div>
    );
  }

  return children;
}
