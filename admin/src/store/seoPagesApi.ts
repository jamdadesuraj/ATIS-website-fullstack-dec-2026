import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

// =====================================================
// CONSTANTS (must match the backend seoPages.constants.ts)
// =====================================================

export const SEO_SECTIONS = [
  'about',
  'portfolio',
  'portfolioDetails',
  'aiTrasformation',
  'aiTrasformationDetails',
  'industries',
  'industriesDetails',
  'services',
  'servicesDetails',
  'product',
  'productDetails',
  'news',
  'newsDetails',
  'career',
  'contact',
  'award',
  'testimonials',
  'ourTeam',
  'faq',
  'privacy',
  'terms',
] as const

// =====================================================
// TYPES
// =====================================================

export interface ILocalizedText {
  en: string
  ar: string
}

export type SeoSection = (typeof SEO_SECTIONS)[number]
export type SeoField = `${SeoSection}${'Title' | 'SubTitle' | 'BgImage'}`

// aboutTitle, aboutSubTitle, aboutBgImage, portfolioTitle, ...
export type ISEOPages = Record<SeoField, ILocalizedText> & {
  _id: string
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

// =====================================================
// API RESPONSE
// =====================================================

export interface SeoPagesResponse<T = ISEOPages | ISEOPages[]> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

// =====================================================
// SEO PAGES API
// =====================================================

export const seoPagesApi = createApi({
  reducerPath: 'seoPagesApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      // Don't manually set Content-Type when using FormData.
      // Browser automatically adds multipart/form-data boundary.

      return headers
    },
  }),

  tagTypes: ['SeoPages'],

  endpoints: (builder) => ({
    // GET ALL (the backend keeps a single record)
    getSeoPages: builder.query<ISEOPages[], void>({
      query: () => ({
        url: '/seo-pages',
        method: 'GET',
      }),

      transformResponse: (response: SeoPagesResponse): ISEOPages[] => {
        if (Array.isArray(response.data)) return response.data

        return response.data ? [response.data] : []
      },

      providesTags: (result) =>
        result
          ? [...result.map((page) => ({ type: 'SeoPages' as const, id: page._id })), { type: 'SeoPages' as const, id: 'LIST' }]
          : [{ type: 'SeoPages' as const, id: 'LIST' }],
    }),

    // GET BY ID
    getSeoPagesById: builder.query<ISEOPages, string>({
      query: (id) => ({
        url: `/seo-pages/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: SeoPagesResponse<ISEOPages>): ISEOPages => response.data,

      providesTags: (_result, _error, id) => [{ type: 'SeoPages', id }],
    }),

    // CREATE (FormData: images + text)
    createSeoPages: builder.mutation<ISEOPages, FormData>({
      query: (formData) => ({
        url: '/seo-pages',
        method: 'POST',
        body: formData,
      }),

      transformResponse: (response: SeoPagesResponse<ISEOPages>): ISEOPages => response.data,

      invalidatesTags: [{ type: 'SeoPages', id: 'LIST' }],
    }),

    // UPDATE (FormData: images + text)
    updateSeoPages: builder.mutation<ISEOPages, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/seo-pages/${id}`,
        method: 'PUT',
        body: data,
      }),

      transformResponse: (response: SeoPagesResponse<ISEOPages>): ISEOPages => response.data,

      invalidatesTags: (_result, _error, { id }) => [
        { type: 'SeoPages', id },
        { type: 'SeoPages', id: 'LIST' },
      ],
    }),

    // DELETE
    deleteSeoPages: builder.mutation<ISEOPages, string>({
      query: (id) => ({
        url: `/seo-pages/${id}`,
        method: 'DELETE',
      }),

      transformResponse: (response: SeoPagesResponse<ISEOPages>): ISEOPages => response.data,

      invalidatesTags: (_result, _error, id) => [
        { type: 'SeoPages', id },
        { type: 'SeoPages', id: 'LIST' },
      ],
    }),
  }),
})

// =====================================================
// EXPORT HOOKS
// =====================================================

export const { useGetSeoPagesQuery, useGetSeoPagesByIdQuery, useCreateSeoPagesMutation, useUpdateSeoPagesMutation, useDeleteSeoPagesMutation } =
  seoPagesApi
