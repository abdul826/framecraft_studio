import { baseApi } from './baseApi.js';

export const serviceApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getServices: build.query({
      query: () => '/services',
      providesTags: ['Service'],
    }),
    getAdminServices: build.query({
      query: () => '/admin/services',
      providesTags: ['Service'],
    }),
    createService: build.mutation({
      query: (body) => ({ url: '/admin/services', method: 'POST', body }),
      invalidatesTags: ['Service'],
    }),
    updateService: build.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/services/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Service'],
    }),
    deleteService: build.mutation({
      query: (id) => ({ url: `/admin/services/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Service'],
    }),
  }),
});

export const {
  useGetServicesQuery,
  useGetAdminServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = serviceApi;
