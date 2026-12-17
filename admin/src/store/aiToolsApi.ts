import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type AiToolStatus = 'active' | 'inactive'

// One logo card
export interface IAiTool {
  _id: string
  logo?: string
  status: AiToolStatus
}

export interface IAiTools {
  _id: string
  title: ILocalizedText // "AI Tools"
  highlightText: ILocalizedText // coloured words: "We Use"
  subTitle: ILocalizedText // "Here is a list of the AI tools we use..."
  aiToolList: IAiTool[] // the logo cards
  createdAt: string
  updatedAt: string
}

interface AiToolsResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE  (POST /ai-tools)
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *   logos          (File, repeat the key for each logo, up to 12)
 *   toolStatuses   -> JSON.stringify(['active', 'inactive', ...])  (matches logos by index, optional)
 *
 * UPDATE  (PUT /ai-tools/:id)  -> text only, send only what changed
 *   title[en] / title[ar] / highlightText[en] / ... / subTitle[ar]
 *
 * ADD LOGOS  (POST /ai-tools/:id/tools)
 *   logos          (File, repeat the key)
 *   toolStatuses   -> JSON.stringify([...])  (optional)
 *
 * UPDATE ONE LOGO  (PATCH /ai-tools/:id/tools/:toolId)
 *   logo           (File, optional)
 *   status         ('active' | 'inactive', optional)
 */

export const aiToolsApi = createApi({
  reducerPath: 'aiToolsApi',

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

  tagTypes: ['AiTools'],

  endpoints: (builder) => ({
    // list (toolStatus: 'active' returns only active logos, use it on the public site)
    getAiTools: builder.query<IAiTools[], { toolStatus?: AiToolStatus } | void>({
      query: (args) => ({
        url: '/ai-tools',
        method: 'GET',
        params: args?.toolStatus ? { toolStatus: args.toolStatus } : undefined,
      }),

      transformResponse: (response: AiToolsResponse<IAiTools[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'AiTools' as const, id: _id })), { type: 'AiTools' as const, id: 'LIST' }]
          : [{ type: 'AiTools' as const, id: 'LIST' }],
    }),

    // single
    getAiToolsById: builder.query<IAiTools, { id: string; toolStatus?: AiToolStatus }>({
      query: ({ id, toolStatus }) => ({
        url: `/ai-tools/${id}`,
        method: 'GET',
        params: toolStatus ? { toolStatus } : undefined,
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'AiTools', id }],
    }),

    // create section (+ logos)
    createAiTools: builder.mutation<IAiTools, FormData>({
      query: (formData) => ({
        url: '/ai-tools',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      invalidatesTags: [{ type: 'AiTools', id: 'LIST' }],
    }),

    // update section text
    updateAiTools: builder.mutation<IAiTools, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/ai-tools/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'AiTools', id },
        { type: 'AiTools', id: 'LIST' },
      ],
    }),

    // delete section (and all its logos)
    deleteAiTools: builder.mutation<IAiTools, string>({
      query: (id) => ({
        url: `/ai-tools/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'AiTools', id },
        { type: 'AiTools', id: 'LIST' },
      ],
    }),

    // add more logos to a section
    addAiToolLogos: builder.mutation<IAiTools, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/ai-tools/${id}/tools`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'AiTools', id },
        { type: 'AiTools', id: 'LIST' },
      ],
    }),

    // change one logo / its status
    updateAiTool: builder.mutation<IAiTools, { id: string; toolId: string; data: FormData }>({
      query: ({ id, toolId, data }) => ({
        url: `/ai-tools/${id}/tools/${toolId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'AiTools', id },
        { type: 'AiTools', id: 'LIST' },
      ],
    }),

    // remove one logo
    deleteAiTool: builder.mutation<IAiTools, { id: string; toolId: string }>({
      query: ({ id, toolId }) => ({
        url: `/ai-tools/${id}/tools/${toolId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: AiToolsResponse<IAiTools>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'AiTools', id },
        { type: 'AiTools', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetAiToolsQuery,
  useGetAiToolsByIdQuery,
  useCreateAiToolsMutation,
  useUpdateAiToolsMutation,
  useDeleteAiToolsMutation,
  useAddAiToolLogosMutation,
  useUpdateAiToolMutation,
  useDeleteAiToolMutation,
} = aiToolsApi
