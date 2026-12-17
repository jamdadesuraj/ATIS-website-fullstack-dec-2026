import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'
import { IServices } from './servicesApi'
import { IProduct } from './productsApi'

// Populated reference (backend populates `name`; adjust if your schemas use another field).
// It is null when the referenced service/product has been removed.
export interface IContactRef {
  _id: string
  name?: string
}

export interface IContact {
  _id: string
  fullName: string
  emailAddress: string
  phone: string
  services?: IServices | null
  products?: IProduct | null
  message: string
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

// What the public contact form sends. `services` / `products` are ObjectId strings.
export interface ContactPayload {
  fullName: string
  emailAddress: string
  phone: string
  services?: string
  products?: string
  message: string
}

interface ContactResponse {
  success: boolean
  statusCode?: number
  message: string
  data?: IContact | IContact[]
}

export const contactApi = createApi({
  reducerPath: 'contactApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      return headers
    },
  }),

  tagTypes: ['Contact'],

  endpoints: (builder) => ({
    // Backend paginates (default 20, max 100), so ask for the maximum page size.
    getContact: builder.query<IContact[], void>({
      query: () => '/enquiries-contacts?limit=100',

      transformResponse: (response: ContactResponse): IContact[] => {
        if (Array.isArray(response.data)) {
          return response.data
        }

        return response.data ? [response.data] : []
      },

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: 'Contact' as const,
                id: _id,
              })),
              { type: 'Contact' as const, id: 'LIST' },
            ]
          : [{ type: 'Contact' as const, id: 'LIST' }],
    }),

    getContactById: builder.query<IContact, string>({
      query: (id) => `/enquiries-contacts/${id}`,

      transformResponse: (response: ContactResponse) => response.data as IContact,

      providesTags: (_result, _error, id) => [{ type: 'Contact', id }],
    }),

    // Public endpoint: responds with { success, message } only (no document).
    createContact: builder.mutation<ContactResponse, ContactPayload>({
      query: (body) => ({
        url: '/enquiries-contacts',
        method: 'POST',
        body,
      }),

      invalidatesTags: [{ type: 'Contact', id: 'LIST' }],
    }),

    // Soft delete: responds with { success, message } only.
    deleteContact: builder.mutation<ContactResponse, string>({
      query: (id) => ({
        url: `/enquiries-contacts/${id}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: 'Contact', id },
        { type: 'Contact', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetContactQuery, useGetContactByIdQuery, useCreateContactMutation, useDeleteContactMutation } = contactApi
