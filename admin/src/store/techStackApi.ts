import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type TechStatus = 'active' | 'inactive'

// One technology card (logo + name + category label)
export interface ITechCat {
  _id: string
  logo?: string
  title: ILocalizedText // "Bootstrap"
  subTitle: ILocalizedText // "FRONTEND"
  status: TechStatus
}

export interface ITechStack {
  _id: string
  title: ILocalizedText // "Our Tech Stack"
  highlightText: ILocalizedText // coloured words: "And Technology"
  subTitle: ILocalizedText // "A comprehensive list of the technologies..."
  category: ITechCat[]
  createdAt: string
  updatedAt: string
}

interface TechStackResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE / UPDATE section  (POST /tech-stack, PUT /tech-stack/:id)
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *   (update: send only what changed)
 *
 * ADD technology  (POST /tech-stack/:id/category)
 *   logo (File, required)
 *   title[en], title[ar]
 *   subTitle[en], subTitle[ar]
 *   status ('active' | 'inactive', optional)
 *
 * UPDATE technology  (PATCH /tech-stack/:id/category/:categoryId)
 *   any of: logo (File), title[en|ar], subTitle[en|ar], status
 */

export const techStackApi = createApi({
  reducerPath: 'techStackApi',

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

  tagTypes: ['TechStack'],

  endpoints: (builder) => ({
    // list (categoryStatus: 'active' returns only active cards, use it on the public site)
    getTechStack: builder.query<ITechStack[], { categoryStatus?: TechStatus } | void>({
      query: (args) => ({
        url: '/tech-stack',
        method: 'GET',
        params: args?.categoryStatus ? { categoryStatus: args.categoryStatus } : undefined,
      }),

      transformResponse: (response: TechStackResponse<ITechStack[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'TechStack' as const, id: _id })), { type: 'TechStack' as const, id: 'LIST' }]
          : [{ type: 'TechStack' as const, id: 'LIST' }],
    }),

    // single
    getTechStackById: builder.query<ITechStack, { id: string; categoryStatus?: TechStatus }>({
      query: ({ id, categoryStatus }) => ({
        url: `/tech-stack/${id}`,
        method: 'GET',
        params: categoryStatus ? { categoryStatus } : undefined,
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'TechStack', id }],
    }),

    // create section
    createTechStack: builder.mutation<ITechStack, FormData>({
      query: (formData) => ({
        url: '/tech-stack',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      invalidatesTags: [{ type: 'TechStack', id: 'LIST' }],
    }),

    // update section text
    updateTechStack: builder.mutation<ITechStack, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/tech-stack/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'TechStack', id },
        { type: 'TechStack', id: 'LIST' },
      ],
    }),

    // delete section (and all its logos)
    deleteTechStack: builder.mutation<ITechStack, string>({
      query: (id) => ({
        url: `/tech-stack/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'TechStack', id },
        { type: 'TechStack', id: 'LIST' },
      ],
    }),

    // add one technology card
    addTechCategory: builder.mutation<ITechStack, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/tech-stack/${id}/category`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'TechStack', id },
        { type: 'TechStack', id: 'LIST' },
      ],
    }),

    // update one technology card
    updateTechCategory: builder.mutation<ITechStack, { id: string; categoryId: string; data: FormData }>({
      query: ({ id, categoryId, data }) => ({
        url: `/tech-stack/${id}/category/${categoryId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'TechStack', id },
        { type: 'TechStack', id: 'LIST' },
      ],
    }),

    // delete one technology card
    deleteTechCategory: builder.mutation<ITechStack, { id: string; categoryId: string }>({
      query: ({ id, categoryId }) => ({
        url: `/tech-stack/${id}/category/${categoryId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TechStackResponse<ITechStack>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'TechStack', id },
        { type: 'TechStack', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetTechStackQuery,
  useGetTechStackByIdQuery,
  useCreateTechStackMutation,
  useUpdateTechStackMutation,
  useDeleteTechStackMutation,
  useAddTechCategoryMutation,
  useUpdateTechCategoryMutation,
  useDeleteTechCategoryMutation,
} = techStackApi
