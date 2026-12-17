import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

// =====================================================
// TYPES (mirror aiTrasformation.interface.ts on the backend)
// =====================================================

export interface ILocalizedText {
  en: string
  ar: string
}

// One line in the "What's Included" list
export interface IIncludes {
  label: ILocalizedText
}

// One card in "Our AI Strategy Services" (Discover / Plan / Build / Launch & Grow)
export interface IStrategy {
  name: ILocalizedText
  img?: string
}

export type AITrasformationStatus = 'active' | 'inactive'

// One AI Trasformation item inside the section
export interface IAITrasformations {
  _id: string

  // Section 1: "Unlock The Power Of AI With The Right Strategy"
  title: ILocalizedText
  subTitle: ILocalizedText
  img?: string // big banner image
  name: ILocalizedText // "Overview"
  desc: ILocalizedText // overview paragraphs
  includes: IIncludes[] // "What's Included" list

  // Section 2: "Our AI Strategy Services"
  strategyTitle: ILocalizedText // "Our AI Strategy"
  highlightText: ILocalizedText // coloured word: "Services"
  strategySubTitle: ILocalizedText
  strategies: IStrategy[] // the cards

  status: AITrasformationStatus
  createdAt: string
  updatedAt: string
}

// The page heading + list of items
export interface IAITrasformation {
  _id: string

  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
  trasformation: IAITrasformations[]
  createdAt: string
  updatedAt: string
}

// Section body is plain JSON (no uploads)
export interface IAITrasformationSectionInput {
  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
}

export type IAITrasformationSectionUpdate = {
  title?: Partial<ILocalizedText>
  highlightText?: Partial<ILocalizedText>
  subTitle?: Partial<ILocalizedText>
}

interface AITrasformationResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * ITEM FormData fields expected by the backend (create / update):
 *
 *   title[en], title[ar]
 *   subTitle[en], subTitle[ar]
 *   name[en], name[ar]
 *   desc[en], desc[ar]
 *   strategyTitle[en], strategyTitle[ar]
 *   highlightText[en], highlightText[ar]
 *   strategySubTitle[en], strategySubTitle[ar]
 *   includes   -> JSON.stringify([{ label: { en, ar } }, ...])
 *   strategies -> JSON.stringify([{ name: { en, ar }, img: existingUrl }, ...])
 *                 (img is only the already-saved URL; omit it for new cards)
 *   img          (File, optional) big banner image
 *   strategyImg0, strategyImg1, ... (File, optional) new image for card number N
 *   status       ('active' | 'inactive')
 */

// =====================================================
// AI TRASFORMATION API
// =====================================================

export const aiTrasformationApi = createApi({
  reducerPath: 'aiTrasformationApi',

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

  tagTypes: ['AITrasformationSection', 'AITrasformationItem'],

  endpoints: (builder) => ({
    /* =====================  SECTION  ===================== */

    // GET SECTION (title, highlightText, subTitle + items). null if not created yet.
    // Optional status filter applies to the items.
    getAITrasformation: builder.query<IAITrasformation | null, { status?: AITrasformationStatus } | void>({
      query: (args) => ({
        url: '/ai-trasformation',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: AITrasformationResponse<IAITrasformation | null>): IAITrasformation | null => response.data ?? null,

      providesTags: (result) => [
        { type: 'AITrasformationSection' as const, id: 'SECTION' },
        ...(result?.trasformation ?? []).map((t) => ({ type: 'AITrasformationItem' as const, id: t._id })),
      ],
    }),

    // CREATE SECTION (JSON, only once)
    createAITrasformationSection: builder.mutation<IAITrasformation, IAITrasformationSectionInput>({
      query: (body) => ({
        url: '/ai-trasformation',
        method: 'POST',
        body,
      }),

      transformResponse: (response: AITrasformationResponse<IAITrasformation>): IAITrasformation => response.data,

      invalidatesTags: [{ type: 'AITrasformationSection', id: 'SECTION' }],
    }),

    // UPDATE SECTION (JSON, partial en/ar allowed)
    updateAITrasformationSection: builder.mutation<IAITrasformation, IAITrasformationSectionUpdate>({
      query: (body) => ({
        url: '/ai-trasformation',
        method: 'PUT',
        body,
      }),

      transformResponse: (response: AITrasformationResponse<IAITrasformation>): IAITrasformation => response.data,

      invalidatesTags: [{ type: 'AITrasformationSection', id: 'SECTION' }],
    }),

    /* =====================  ITEMS  ===================== */

    // GET ONE ITEM
    getTrasformationById: builder.query<IAITrasformations, string>({
      query: (trasformationId) => `/ai-trasformation/trasformation/${trasformationId}`,

      transformResponse: (response: AITrasformationResponse<IAITrasformations>): IAITrasformations => response.data,

      providesTags: (_result, _error, trasformationId) => [{ type: 'AITrasformationItem', id: trasformationId }],
    }),

    // CREATE ITEM (FormData)
    createTrasformation: builder.mutation<IAITrasformations, FormData>({
      query: (formData) => ({
        url: '/ai-trasformation/trasformation',
        method: 'POST',
        body: formData,
      }),

      transformResponse: (response: AITrasformationResponse<IAITrasformations>): IAITrasformations => response.data,

      invalidatesTags: [{ type: 'AITrasformationSection', id: 'SECTION' }],
    }),

    // UPDATE ITEM (FormData)
    updateTrasformation: builder.mutation<IAITrasformations, { trasformationId: string; data: FormData }>({
      query: ({ trasformationId, data }) => ({
        url: `/ai-trasformation/trasformation/${trasformationId}`,
        method: 'PUT',
        body: data,
      }),

      transformResponse: (response: AITrasformationResponse<IAITrasformations>): IAITrasformations => response.data,

      invalidatesTags: (_result, _error, { trasformationId }) => [
        { type: 'AITrasformationItem', id: trasformationId },
        { type: 'AITrasformationSection', id: 'SECTION' },
      ],
    }),

    // DELETE ITEM
    deleteTrasformation: builder.mutation<IAITrasformations, string>({
      query: (trasformationId) => ({
        url: `/ai-trasformation/trasformation/${trasformationId}`,
        method: 'DELETE',
      }),

      transformResponse: (response: AITrasformationResponse<IAITrasformations>): IAITrasformations => response.data,

      invalidatesTags: (_result, _error, trasformationId) => [
        { type: 'AITrasformationItem', id: trasformationId },
        { type: 'AITrasformationSection', id: 'SECTION' },
      ],
    }),
  }),
})

// =====================================================
// EXPORT HOOKS
// =====================================================

export const {
  useGetAITrasformationQuery,
  useCreateAITrasformationSectionMutation,
  useUpdateAITrasformationSectionMutation,
  useGetTrasformationByIdQuery,
  useCreateTrasformationMutation,
  useUpdateTrasformationMutation,
  useDeleteTrasformationMutation,
} = aiTrasformationApi
