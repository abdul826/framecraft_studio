import { baseApi } from './baseApi.js';

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMediaList: build.query({
      query: (params = {}) => ({ url: '/admin/media', params }),
      transformResponse: (data, meta) => ({ items: data, pagination: meta?.pagination }),
      providesTags: ['Media'],
    }),
    authorizeUpload: build.mutation({
      query: (body) => ({ url: '/admin/media/upload-authorize', method: 'POST', body }),
    }),
    completeUpload: build.mutation({
      query: (body) => ({ url: '/admin/media/complete', method: 'POST', body }),
      invalidatesTags: ['Media'],
    }),
    updateMedia: build.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/media/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Media'],
    }),
    deleteMedia: build.mutation({
      query: (id) => ({ url: `/admin/media/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Media'],
    }),
  }),
});

export const {
  useGetMediaListQuery,
  useAuthorizeUploadMutation,
  useCompleteUploadMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
} = mediaApi;
