import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type AwardStatus = 'active' | 'inactive'

// One award card
export interface IAward {
  _id: string
  yr: ILocalizedText
  title: ILocalizedText
  subTitle: ILocalizedText
  status: AwardStatus
}

export interface IAwards {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  awardsList: IAward[] // the award cards
  createdAt: string
  updatedAt: string
}

// ---------- Request payloads (JSON bodies) ----------

export type AwardInput = {
  yr: ILocalizedText
  title: ILocalizedText
  subTitle: ILocalizedText
  status?: AwardStatus
}

export type CreateAwardsInput = {
  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
  awardsList?: AwardInput[] // optional: create the section with its awards
}

// send only what changed; either language can be sent alone
type PartialLocalized = Partial<ILocalizedText>

export type UpdateAwardsInput = {
  title?: PartialLocalized
  highlightText?: PartialLocalized
  subTitle?: PartialLocalized
}

export type UpdateAwardInput = {
  yr?: PartialLocalized
  title?: PartialLocalized
  subTitle?: PartialLocalized
  status?: AwardStatus
}

interface AwardsResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * Endpoints expected by the backend (all bodies are JSON):
 *
 * CREATE        POST   /awards                     { title, highlightText, subTitle, awardsList? }
 * UPDATE TEXT   PUT    /awards/:id                 { title?, highlightText?, subTitle? }
 * DELETE        DELETE /awards/:id
 * ADD AWARD     POST   /awards/:id/awards          { yr, title, subTitle, status? }
 * UPDATE AWARD  PATCH  /awards/:id/awards/:awardId { yr?, title?, subTitle?, status? }
 * DELETE AWARD  DELETE /awards/:id/awards/:awardId
 *
 * GET /awards and GET /awards/:id accept ?status=active|inactive (filters awardsList).
 */

export const awardsApi = createApi({
  reducerPath: 'awardsApi',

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

  tagTypes: ['Awards'],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active awards, use it on the public site)
    getAwards: builder.query<IAwards[], { status?: AwardStatus } | void>({
      query: (args) => ({
        url: '/awards',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: AwardsResponse<IAwards[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Awards' as const, id: _id })), { type: 'Awards' as const, id: 'LIST' }]
          : [{ type: 'Awards' as const, id: 'LIST' }],
    }),

    // single
    getAwardsById: builder.query<IAwards, { id: string; status?: AwardStatus }>({
      query: ({ id, status }) => ({
        url: `/awards/${id}`,
        method: 'GET',
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Awards', id }],
    }),

    // create section (optionally with awards)
    createAwards: builder.mutation<IAwards, CreateAwardsInput>({
      query: (body) => ({
        url: '/awards',
        method: 'POST',
        body,
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      invalidatesTags: [{ type: 'Awards', id: 'LIST' }],
    }),

    // update section text
    updateAwards: builder.mutation<IAwards, { id: string; data: UpdateAwardsInput }>({
      query: ({ id, data }) => ({
        url: `/awards/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Awards', id },
        { type: 'Awards', id: 'LIST' },
      ],
    }),

    // delete section (and all its awards)
    deleteAwards: builder.mutation<IAwards, string>({
      query: (id) => ({
        url: `/awards/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Awards', id },
        { type: 'Awards', id: 'LIST' },
      ],
    }),

    // add one award to a section
    addAward: builder.mutation<IAwards, { id: string; data: AwardInput }>({
      query: ({ id, data }) => ({
        url: `/awards/${id}/awards`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Awards', id },
        { type: 'Awards', id: 'LIST' },
      ],
    }),

    // change one award (text and/or status)
    updateAward: builder.mutation<IAwards, { id: string; awardId: string; data: UpdateAwardInput }>({
      query: ({ id, awardId, data }) => ({
        url: `/awards/${id}/awards/${awardId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Awards', id },
        { type: 'Awards', id: 'LIST' },
      ],
    }),

    // remove one award
    deleteAward: builder.mutation<IAwards, { id: string; awardId: string }>({
      query: ({ id, awardId }) => ({
        url: `/awards/${id}/awards/${awardId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: AwardsResponse<IAwards>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Awards', id },
        { type: 'Awards', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetAwardsQuery,
  useGetAwardsByIdQuery,
  useCreateAwardsMutation,
  useUpdateAwardsMutation,
  useDeleteAwardsMutation,
  useAddAwardMutation,
  useUpdateAwardMutation,
  useDeleteAwardMutation,
} = awardsApi
