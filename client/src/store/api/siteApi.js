import { baseApi } from './baseApi.js';

export const siteApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getSite: build.query({
      query: () => '/site',
      providesTags: ['Site'],
    }),
    getAdminSite: build.query({
      query: () => '/admin/site',
      providesTags: ['Site'],
    }),
    updateSite: build.mutation({
      query: (body) => ({ url: '/admin/site', method: 'PATCH', body }),
      invalidatesTags: ['Site'],
    }),
  }),
});

export const { useGetSiteQuery, useGetAdminSiteQuery, useUpdateSiteMutation } = siteApi;
