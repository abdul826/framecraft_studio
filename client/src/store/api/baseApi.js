import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

function readCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.split('; ').find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState, type }) => {
    // Mutations echo the CSRF token (double-submit cookie). The token is kept in memory, never in localStorage.
    if (type === 'mutation') {
      const token = getState().auth.csrfToken || readCookie('fc_csrf');
      if (token) headers.set('x-csrf-token', token);
    }
    return headers;
  },
});

// Unwraps the `{ data, meta }` envelope so hooks return the payload directly.
async function baseQuery(args, api, extraOptions) {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.data && typeof result.data === 'object' && 'data' in result.data) {
    return { data: result.data.data, meta: { ...result.meta, pagination: result.data.meta } };
  }
  return result;
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Auth', 'Site', 'Category', 'Service', 'Project', 'Media'],
  endpoints: () => ({}),
});

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return '';
  if (error.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection and try again.';
  return error.data?.error?.message || fallback;
}

// Maps server validation details to `{ fieldName: message }` for inline form errors.
export function getApiFieldErrors(error) {
  const details = error?.data?.error?.details;
  if (!Array.isArray(details)) return {};
  return Object.fromEntries(details.filter((d) => d.field).map((d) => [d.field, d.message]));
}

export function isUnauthorized(error) {
  return error?.status === 401;
}
