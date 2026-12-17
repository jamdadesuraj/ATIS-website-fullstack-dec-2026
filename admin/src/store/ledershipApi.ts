import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type LeaderStatus = 'active' | 'inactive'

// One leader card
export interface ILeader {
  _id: string
  img?: string
  designation: ILocalizedText
  name: ILocalizedText
  shortDesc: ILocalizedText
  status: LeaderStatus
}

export interface ILeadership {
  _id: string
  badge: ILocalizedText
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  ledershipList: ILeader[] // the leader cards
  createdAt: string
  updatedAt: string
}

interface LeadershipResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE  (POST /ledership)  -> text only, add leaders afterwards
 *   badge[en], badge[ar]
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *
 * UPDATE  (PUT /ledership/:id)  -> text only, send only what changed
 *   badge[en] / badge[ar] / title[...] / highlightText[...] / subTitle[...]
 *
 * ADD LEADER  (POST /ledership/:id/leaders)
 *   name[en], name[ar]
 *   designation[en], designation[ar]
 *   shortDesc[en], shortDesc[ar]
 *   status   ('active' | 'inactive', optional, defaults to 'active')
 *   img      (File, optional)
 *
 * UPDATE ONE LEADER  (PATCH /ledership/:id/leaders/:leaderId)  -> send only what changed
 *   name[...] / designation[...] / shortDesc[...] / status / img (File)
 */

export const leadershipApi = createApi({
  reducerPath: 'leadershipApi',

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

  tagTypes: ['Leadership'],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active leaders, use it on the public site)
    getLeadership: builder.query<ILeadership[], { status?: LeaderStatus } | void>({
      query: (args) => ({
        url: '/ledership',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: LeadershipResponse<ILeadership[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Leadership' as const, id: _id })), { type: 'Leadership' as const, id: 'LIST' }]
          : [{ type: 'Leadership' as const, id: 'LIST' }],
    }),

    // single
    getLeadershipById: builder.query<ILeadership, { id: string; status?: LeaderStatus }>({
      query: ({ id, status }) => ({
        url: `/ledership/${id}`,
        method: 'GET',
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Leadership', id }],
    }),

    // create section (text only)
    createLeadership: builder.mutation<ILeadership, FormData>({
      query: (formData) => ({
        url: '/ledership',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      invalidatesTags: [{ type: 'Leadership', id: 'LIST' }],
    }),

    // update section text
    updateLeadership: builder.mutation<ILeadership, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/ledership/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Leadership', id },
        { type: 'Leadership', id: 'LIST' },
      ],
    }),

    // delete section (and all its leaders)
    deleteLeadership: builder.mutation<ILeadership, string>({
      query: (id) => ({
        url: `/ledership/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Leadership', id },
        { type: 'Leadership', id: 'LIST' },
      ],
    }),

    // add one leader to a section
    addLeader: builder.mutation<ILeadership, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/ledership/${id}/leaders`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Leadership', id },
        { type: 'Leadership', id: 'LIST' },
      ],
    }),

    // change one leader (text, status and/or image)
    updateLeader: builder.mutation<ILeadership, { id: string; leaderId: string; data: FormData }>({
      query: ({ id, leaderId, data }) => ({
        url: `/ledership/${id}/leaders/${leaderId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Leadership', id },
        { type: 'Leadership', id: 'LIST' },
      ],
    }),

    // remove one leader
    deleteLeader: builder.mutation<ILeadership, { id: string; leaderId: string }>({
      query: ({ id, leaderId }) => ({
        url: `/ledership/${id}/leaders/${leaderId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: LeadershipResponse<ILeadership>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Leadership', id },
        { type: 'Leadership', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetLeadershipQuery,
  useGetLeadershipByIdQuery,
  useCreateLeadershipMutation,
  useUpdateLeadershipMutation,
  useDeleteLeadershipMutation,
  useAddLeaderMutation,
  useUpdateLeaderMutation,
  useDeleteLeaderMutation,
} = leadershipApi
