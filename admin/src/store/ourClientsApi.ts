import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type ClientStatus = 'active' | 'inactive'

// One client logo
export interface IClient {
  _id: string
  logo?: string
  status: ClientStatus
}

export interface IOurClients {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  clientList: IClient[] // the logos
  createdAt: string
  updatedAt: string
}

interface OurClientsResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE  (POST /our-clients)
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *   logos            (File, repeat the key for each logo, up to 12)
 *   clientStatuses   -> JSON.stringify(['active', 'inactive', ...])  (matches logos by index, optional)
 *
 * UPDATE  (PUT /our-clients/:id)  -> text only, send only what changed
 *   title[en] / title[ar] / highlightText[en] / ... / subTitle[ar]
 *
 * ADD LOGOS  (POST /our-clients/:id/clients)
 *   logos            (File, repeat the key)
 *   clientStatuses   -> JSON.stringify([...])  (optional)
 *
 * UPDATE ONE LOGO  (PATCH /our-clients/:id/clients/:clientId)
 *   logo             (File, optional)
 *   status           ('active' | 'inactive', optional)
 */

export const ourClientsApi = createApi({
  reducerPath: 'ourClientsApi',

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

  tagTypes: ['OurClients'],

  endpoints: (builder) => ({
    // list (clientStatus: 'active' returns only active logos, use it on the public site)
    getOurClients: builder.query<IOurClients[], { clientStatus?: ClientStatus } | void>({
      query: (args) => ({
        url: '/our-clients',
        method: 'GET',
        params: args?.clientStatus ? { clientStatus: args.clientStatus } : undefined,
      }),

      transformResponse: (response: OurClientsResponse<IOurClients[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'OurClients' as const, id: _id })), { type: 'OurClients' as const, id: 'LIST' }]
          : [{ type: 'OurClients' as const, id: 'LIST' }],
    }),

    // single
    getOurClientsById: builder.query<IOurClients, { id: string; clientStatus?: ClientStatus }>({
      query: ({ id, clientStatus }) => ({
        url: `/our-clients/${id}`,
        method: 'GET',
        params: clientStatus ? { clientStatus } : undefined,
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'OurClients', id }],
    }),

    // create section (+ logos)
    createOurClients: builder.mutation<IOurClients, FormData>({
      query: (formData) => ({
        url: '/our-clients',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      invalidatesTags: [{ type: 'OurClients', id: 'LIST' }],
    }),

    // update section text
    updateOurClients: builder.mutation<IOurClients, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/our-clients/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'OurClients', id },
        { type: 'OurClients', id: 'LIST' },
      ],
    }),

    // delete section (and all its logos)
    deleteOurClients: builder.mutation<IOurClients, string>({
      query: (id) => ({
        url: `/our-clients/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'OurClients', id },
        { type: 'OurClients', id: 'LIST' },
      ],
    }),

    // add more logos to a section
    addClientLogos: builder.mutation<IOurClients, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/our-clients/${id}/clients`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'OurClients', id },
        { type: 'OurClients', id: 'LIST' },
      ],
    }),

    // change one logo / its status
    updateClient: builder.mutation<IOurClients, { id: string; clientId: string; data: FormData }>({
      query: ({ id, clientId, data }) => ({
        url: `/our-clients/${id}/clients/${clientId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'OurClients', id },
        { type: 'OurClients', id: 'LIST' },
      ],
    }),

    // remove one logo
    deleteClient: builder.mutation<IOurClients, { id: string; clientId: string }>({
      query: ({ id, clientId }) => ({
        url: `/our-clients/${id}/clients/${clientId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: OurClientsResponse<IOurClients>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'OurClients', id },
        { type: 'OurClients', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetOurClientsQuery,
  useGetOurClientsByIdQuery,
  useCreateOurClientsMutation,
  useUpdateOurClientsMutation,
  useDeleteOurClientsMutation,
  useAddClientLogosMutation,
  useUpdateClientMutation,
  useDeleteClientMutation,
} = ourClientsApi
