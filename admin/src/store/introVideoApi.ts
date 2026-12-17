import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

// one of the multiple titles shown over the video
export interface IIntroText {
  title: ILocalizedText
}

export interface IIntroVideo {
  _id: string
  text: IIntroText[]
  bgVideo?: string // background video URL
  createdAt: string
  updatedAt: string
}

interface IntroVideoResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend (create / update):
 *
 *   text      -> JSON.stringify([{ title: { en, ar } }, { title: { en, ar } }, ...])
 *                (on update the whole list is replaced, so always send the full list)
 *   bgVideo   (File, optional) background video; on update it replaces the old one
 */

export const introVideoApi = createApi({
  reducerPath: 'introVideoApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      // Do NOT set Content-Type here. For FormData the browser must set
      // multipart/form-data with the boundary, otherwise multer can't parse
      // the body and req.file / req.body come through empty.
      return headers
    },
  }),

  tagTypes: ['IntroVideo'],

  endpoints: (builder) => ({
    // list
    getIntroVideo: builder.query<IIntroVideo[], void>({
      query: () => ({
        url: '/intro-video',
        method: 'GET',
      }),

      transformResponse: (response: IntroVideoResponse<IIntroVideo[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'IntroVideo' as const, id: _id })), { type: 'IntroVideo' as const, id: 'LIST' }]
          : [{ type: 'IntroVideo' as const, id: 'LIST' }],
    }),

    // single
    getIntroVideoById: builder.query<IIntroVideo, string>({
      query: (id) => `/intro-video/${id}`,
      transformResponse: (response: IntroVideoResponse<IIntroVideo>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'IntroVideo', id }],
    }),

    // create
    createIntroVideo: builder.mutation<IIntroVideo, FormData>({
      query: (formData) => ({
        url: '/intro-video',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: IntroVideoResponse<IIntroVideo>) => response.data,
      invalidatesTags: [{ type: 'IntroVideo', id: 'LIST' }],
    }),

    // update
    updateIntroVideo: builder.mutation<IIntroVideo, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/intro-video/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: IntroVideoResponse<IIntroVideo>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'IntroVideo', id },
        { type: 'IntroVideo', id: 'LIST' },
      ],
    }),

    // delete
    deleteIntroVideo: builder.mutation<IIntroVideo, string>({
      query: (id) => ({
        url: `/intro-video/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: IntroVideoResponse<IIntroVideo>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'IntroVideo', id },
        { type: 'IntroVideo', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetIntroVideoQuery,
  useGetIntroVideoByIdQuery,
  useCreateIntroVideoMutation,
  useUpdateIntroVideoMutation,
  useDeleteIntroVideoMutation,
} = introVideoApi
