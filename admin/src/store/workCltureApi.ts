import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type ImageStatus = 'active' | 'inactive'

// One image card
export interface IImage {
  _id: string
  img?: string
  status: ImageStatus
}

export interface IWorkCulture {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  imgList: IImage[] // the image cards
  createdAt: string
  updatedAt: string
}

interface WorkCultureResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE  (POST /work-culture)
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *   imgs          (File, repeat the key for each image, up to 12)
 *   imgStatuses   -> JSON.stringify(['active', 'inactive', ...])  (matches imgs by index, optional)
 *
 * UPDATE  (PUT /work-culture/:id)  -> text only, send only what changed
 *   title[en] / title[ar] / highlightText[en] / ... / subTitle[ar]
 *
 * ADD IMAGES  (POST /work-culture/:id/images)
 *   imgs          (File, repeat the key)
 *   imgStatuses   -> JSON.stringify([...])  (optional)
 *
 * UPDATE ONE IMAGE  (PATCH /work-culture/:id/images/:imageId)
 *   img           (File, optional)
 *   status        ('active' | 'inactive', optional)
 */

export const workCultureApi = createApi({
  reducerPath: 'workCultureApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      // Do NOT set Content-Type here. For FormData the browser must set
      // multipart/form-data with the boundary, otherwise multer can't parse
      // the body and req.files / req.body come through empty.
      return headers
    },
  }),

  tagTypes: ['WorkCulture'],

  endpoints: (builder) => ({
    // list (imgStatus: 'active' returns only active images, use it on the public site)
    getWorkCulture: builder.query<IWorkCulture[], { imgStatus?: ImageStatus } | void>({
      query: (args) => ({
        url: '/work-culture',
        method: 'GET',
        params: args?.imgStatus ? { imgStatus: args.imgStatus } : undefined,
      }),

      transformResponse: (response: WorkCultureResponse<IWorkCulture[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'WorkCulture' as const, id: _id })), { type: 'WorkCulture' as const, id: 'LIST' }]
          : [{ type: 'WorkCulture' as const, id: 'LIST' }],
    }),

    // single
    getWorkCultureById: builder.query<IWorkCulture, { id: string; imgStatus?: ImageStatus }>({
      query: ({ id, imgStatus }) => ({
        url: `/work-culture/${id}`,
        method: 'GET',
        params: imgStatus ? { imgStatus } : undefined,
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'WorkCulture', id }],
    }),

    // create section (+ images)
    createWorkCulture: builder.mutation<IWorkCulture, FormData>({
      query: (formData) => ({
        url: '/work-culture',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      invalidatesTags: [{ type: 'WorkCulture', id: 'LIST' }],
    }),

    // update section text
    updateWorkCulture: builder.mutation<IWorkCulture, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/work-culture/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'WorkCulture', id },
        { type: 'WorkCulture', id: 'LIST' },
      ],
    }),

    // delete section (and all its images)
    deleteWorkCulture: builder.mutation<IWorkCulture, string>({
      query: (id) => ({
        url: `/work-culture/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'WorkCulture', id },
        { type: 'WorkCulture', id: 'LIST' },
      ],
    }),

    // add more images to a section
    addWorkCultureImages: builder.mutation<IWorkCulture, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/work-culture/${id}/images`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'WorkCulture', id },
        { type: 'WorkCulture', id: 'LIST' },
      ],
    }),

    // change one image / its status
    updateWorkCultureImage: builder.mutation<IWorkCulture, { id: string; imageId: string; data: FormData }>({
      query: ({ id, imageId, data }) => ({
        url: `/work-culture/${id}/images/${imageId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'WorkCulture', id },
        { type: 'WorkCulture', id: 'LIST' },
      ],
    }),

    // remove one image
    deleteWorkCultureImage: builder.mutation<IWorkCulture, { id: string; imageId: string }>({
      query: ({ id, imageId }) => ({
        url: `/work-culture/${id}/images/${imageId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: WorkCultureResponse<IWorkCulture>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'WorkCulture', id },
        { type: 'WorkCulture', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetWorkCultureQuery,
  useGetWorkCultureByIdQuery,
  useCreateWorkCultureMutation,
  useUpdateWorkCultureMutation,
  useDeleteWorkCultureMutation,
  useAddWorkCultureImagesMutation,
  useUpdateWorkCultureImageMutation,
  useDeleteWorkCultureImageMutation,
} = workCultureApi
