import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface IBenefit {
  icon?: string
  title: ILocalizedText
  subTitle: ILocalizedText
  status: 'active' | 'inactive'
}

export interface ICareerBenifits {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
  featuresList: IBenefit[]
  createdAt: string
  updatedAt: string
}

export type CareerBenifitsPayload = Pick<ICareerBenifits, 'title' | 'highlightText' | 'subTitle' | 'featuresList'>

interface Res<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export const careerBenifitsApi = createApi({
  reducerPath: 'careerBenifitsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),
  tagTypes: ['CareerBenifits'],
  endpoints: (builder) => ({
    getCareerBenifits: builder.query<ICareerBenifits[], void>({
      query: () => '/career-benifits',
      transformResponse: (res: Res<ICareerBenifits[]>) => res.data ?? [],
      providesTags: ['CareerBenifits'],
    }),
    getCareerBenifitsById: builder.query<ICareerBenifits, string>({
      query: (id) => `/career-benifits/${id}`,
      transformResponse: (res: Res<ICareerBenifits>) => res.data,
      providesTags: ['CareerBenifits'],
    }),
    createCareerBenifits: builder.mutation<Res<ICareerBenifits>, CareerBenifitsPayload>({
      query: (body) => ({ url: '/career-benifits', method: 'POST', body }),
      invalidatesTags: ['CareerBenifits'],
    }),
    updateCareerBenifits: builder.mutation<Res<ICareerBenifits>, { id: string; data: Partial<CareerBenifitsPayload> }>({
      query: ({ id, data }) => ({ url: `/career-benifits/${id}`, method: 'PUT', body: data }),
      invalidatesTags: ['CareerBenifits'],
    }),
    deleteCareerBenifits: builder.mutation<Res<ICareerBenifits>, string>({
      query: (id) => ({ url: `/career-benifits/${id}`, method: 'DELETE' }),
      invalidatesTags: ['CareerBenifits'],
    }),
  }),
})

export const {
  useGetCareerBenifitsQuery,
  useGetCareerBenifitsByIdQuery,
  useCreateCareerBenifitsMutation,
  useUpdateCareerBenifitsMutation,
  useDeleteCareerBenifitsMutation,
} = careerBenifitsApi
