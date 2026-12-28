import { baseApi } from './baseApi.js';

// Both public and admin project lists share the 'Project' tag so any admin change refreshes public views too.
export const projectApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getProjects: build.query({
      query: (params = {}) => ({ url: '/projects', params }),
      transformResponse: (data, meta) => ({ items: data, pagination: meta?.pagination }),
      providesTags: ['Project'],
    }),
    getProject: build.query({
      query: (slug) => `/projects/${encodeURIComponent(slug)}`,
      providesTags: ['Project'],
    }),
    getAdminProjects: build.query({
      query: (params = {}) => ({ url: '/admin/projects', params }),
      transformResponse: (data, meta) => ({ items: data, pagination: meta?.pagination }),
      providesTags: ['Project'],
    }),
    getAdminProject: build.query({
      query: (id) => `/admin/projects/${id}`,
      providesTags: ['Project'],
    }),
    createProject: build.mutation({
      query: (body) => ({ url: '/admin/projects', method: 'POST', body }),
      invalidatesTags: ['Project', 'Category', 'Site'],
    }),
    updateProject: build.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/projects/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Project', 'Category', 'Site'],
    }),
    updateProjectStatus: build.mutation({
      query: ({ id, status }) => ({ url: `/admin/projects/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Project', 'Category', 'Site'],
    }),
    deleteProject: build.mutation({
      query: (id) => ({ url: `/admin/projects/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Project', 'Category', 'Site'],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectQuery,
  useGetAdminProjectsQuery,
  useGetAdminProjectQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useUpdateProjectStatusMutation,
  useDeleteProjectMutation,
} = projectApi;
