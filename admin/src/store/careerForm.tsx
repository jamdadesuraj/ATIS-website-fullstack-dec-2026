import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export type NoticePeriod = 'immediate' | '15 days' | '30 days' | '60 days' | '90 days'

export interface ICareerForm {
  _id: string
  jobTitle: { _id: string; title: { en: string; ar: string } | null }
  fullName: string
  emailAddress: string
  phone: string
  currentLocation: string
  totalExperience: string
  currentCTC?: string
  expectedCTC?: string
  noticPeriod: NoticePeriod
  linkdin?: string
  portfolio?: string
  resume: string
  message?: string
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

interface CareerFormResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * createCareerForm FormData:
 *   jobTitle (job _id), fullName, emailAddress, phone, currentLocation,
 *   totalExperience, currentCTC, expectedCTC, noticPeriod, linkdin,
 *   portfolio, resume (File), message, agree ('true')
 */

export const careerFormApi = createApi({
  reducerPath: 'careerFormApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      // don't set Content-Type: the browser adds the FormData boundary
      return headers
    },
  }),

  tagTypes: ['CareerForm'],

  endpoints: (builder) => ({
    getCareerForm: builder.query<ICareerForm[], { jobTitle?: string } | void>({
      query: (args) => ({
        url: '/career-form',
        params: args?.jobTitle ? { jobTitle: args.jobTitle } : undefined,
      }),
      transformResponse: (response: CareerFormResponse<ICareerForm[]>) => response.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({ type: 'CareerForm' as const, id: _id })),
        { type: 'CareerForm' as const, id: 'LIST' },
      ],
    }),

    getCareerFormById: builder.query<ICareerForm, string>({
      query: (id) => `/career-form/${id}`,
      transformResponse: (response: CareerFormResponse<ICareerForm>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'CareerForm', id }],
    }),

    createCareerForm: builder.mutation<{ _id: string }, FormData>({
      query: (body) => ({ url: '/career-form', method: 'POST', body }),
      transformResponse: (response: CareerFormResponse<{ _id: string }>) => response.data,
      invalidatesTags: [{ type: 'CareerForm', id: 'LIST' }],
    }),

    deleteCareerForm: builder.mutation<{ _id: string }, string>({
      query: (id) => ({ url: `/career-form/${id}`, method: 'DELETE' }),
      transformResponse: (response: CareerFormResponse<{ _id: string }>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'CareerForm', id },
        { type: 'CareerForm', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetCareerFormQuery, useGetCareerFormByIdQuery, useCreateCareerFormMutation, useDeleteCareerFormMutation } = careerFormApi
