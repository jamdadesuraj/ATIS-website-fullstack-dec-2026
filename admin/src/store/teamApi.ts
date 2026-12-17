import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type MemberStatus = 'active' | 'inactive'

// One team member card
export interface ITeamMember {
  _id: string
  img?: string
  designation: ILocalizedText
  name: ILocalizedText
  status: MemberStatus
}

export interface ITeam {
  _id: string
  badge: ILocalizedText
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  ledershipList: ITeamMember[] // the member cards (field name kept from the backend)
  createdAt: string
  updatedAt: string
}

interface TeamResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export const teamApi = createApi({
  reducerPath: 'teamApi',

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

  tagTypes: ['Team'],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active members, use it on the public site)
    getTeam: builder.query<ITeam[], { status?: MemberStatus } | void>({
      query: (args) => ({
        url: '/our-team',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: TeamResponse<ITeam[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Team' as const, id: _id })), { type: 'Team' as const, id: 'LIST' }]
          : [{ type: 'Team' as const, id: 'LIST' }],
    }),

    // single
    getTeamById: builder.query<ITeam, { id: string; status?: MemberStatus }>({
      query: ({ id, status }) => ({
        url: `/our-team/${id}`,
        method: 'GET',
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Team', id }],
    }),

    // create section (text only)
    createTeam: builder.mutation<ITeam, FormData>({
      query: (formData) => ({
        url: '/our-team',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      invalidatesTags: [{ type: 'Team', id: 'LIST' }],
    }),

    // update section text
    updateTeam: builder.mutation<ITeam, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/our-team/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),

    // delete section (and all its members)
    deleteTeam: builder.mutation<ITeam, string>({
      query: (id) => ({
        url: `/our-team/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),

    // add one member to a section
    addTeamMember: builder.mutation<ITeam, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/our-team/${id}/members`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),

    // change one member (text, status and/or image)
    updateTeamMember: builder.mutation<ITeam, { id: string; memberId: string; data: FormData }>({
      query: ({ id, memberId, data }) => ({
        url: `/our-team/${id}/members/${memberId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),

    // remove one member
    deleteTeamMember: builder.mutation<ITeam, { id: string; memberId: string }>({
      query: ({ id, memberId }) => ({
        url: `/our-team/${id}/members/${memberId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Team', id },
        { type: 'Team', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetTeamQuery,
  useGetTeamByIdQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useAddTeamMemberMutation,
  useUpdateTeamMemberMutation,
  useDeleteTeamMemberMutation,
} = teamApi
