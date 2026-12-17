import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type PortfolioStatus = 'active' | 'inactive'

// One project card (image + project name + category)
export interface IPortfolioItem {
  _id: string
  img?: string
  category: ILocalizedText // "Mobile Apps" (filter tab)
  projectName: ILocalizedText // "Interior Design App"
  status: PortfolioStatus
}

export interface IPortfolioSection {
  _id: string
  title: ILocalizedText // "Our"
  highlightText: ILocalizedText // coloured word: "Portfolio"
  subTitle: ILocalizedText // "A selection of apps, websites and AI products..."
  portfolioList: IPortfolioItem[]
  createdAt: string
  updatedAt: string
}

interface PortfolioResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE / UPDATE section  (POST /portfolio, PUT /portfolio/:id)
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *   (update: send only what changed)
 *
 * ADD project  (POST /portfolio/:id/items)
 *   img (File, required)
 *   category[en], category[ar]
 *   projectName[en], projectName[ar]
 *   status ('active' | 'inactive', optional)
 *
 * UPDATE project  (PATCH /portfolio/:id/items/:itemId)
 *   any of: img (File), category[en|ar], projectName[en|ar], status
 */

export const portfolioApi = createApi({
  reducerPath: 'portfolioApi',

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

  tagTypes: ['Portfolio'],

  endpoints: (builder) => ({
    // list (portfolioStatus: 'active' returns only active projects, use it on the public site)
    getPortfolio: builder.query<IPortfolioSection[], { portfolioStatus?: PortfolioStatus } | void>({
      query: (args) => ({
        url: '/portfolio',
        method: 'GET',
        params: args?.portfolioStatus ? { portfolioStatus: args.portfolioStatus } : undefined,
      }),

      transformResponse: (response: PortfolioResponse<IPortfolioSection[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Portfolio' as const, id: _id })), { type: 'Portfolio' as const, id: 'LIST' }]
          : [{ type: 'Portfolio' as const, id: 'LIST' }],
    }),

    // single
    getPortfolioById: builder.query<IPortfolioSection, { id: string; portfolioStatus?: PortfolioStatus }>({
      query: ({ id, portfolioStatus }) => ({
        url: `/portfolio/${id}`,
        method: 'GET',
        params: portfolioStatus ? { portfolioStatus } : undefined,
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Portfolio', id }],
    }),

    // create section
    createPortfolio: builder.mutation<IPortfolioSection, FormData>({
      query: (formData) => ({
        url: '/portfolio',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      invalidatesTags: [{ type: 'Portfolio', id: 'LIST' }],
    }),

    // update section text
    updatePortfolio: builder.mutation<IPortfolioSection, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/portfolio/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
      ],
    }),

    // delete section (and all its images)
    deletePortfolio: builder.mutation<IPortfolioSection, string>({
      query: (id) => ({
        url: `/portfolio/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
      ],
    }),

    // add one project
    addPortfolioItem: builder.mutation<IPortfolioSection, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/portfolio/${id}/items`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
      ],
    }),

    // update one project
    updatePortfolioItem: builder.mutation<IPortfolioSection, { id: string; itemId: string; data: FormData }>({
      query: ({ id, itemId, data }) => ({
        url: `/portfolio/${id}/items/${itemId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
      ],
    }),

    // delete one project
    deletePortfolioItem: builder.mutation<IPortfolioSection, { id: string; itemId: string }>({
      query: ({ id, itemId }) => ({
        url: `/portfolio/${id}/items/${itemId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: PortfolioResponse<IPortfolioSection>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Portfolio', id },
        { type: 'Portfolio', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetPortfolioQuery,
  useGetPortfolioByIdQuery,
  useCreatePortfolioMutation,
  useUpdatePortfolioMutation,
  useDeletePortfolioMutation,
  useAddPortfolioItemMutation,
  useUpdatePortfolioItemMutation,
  useDeletePortfolioItemMutation,
} = portfolioApi
