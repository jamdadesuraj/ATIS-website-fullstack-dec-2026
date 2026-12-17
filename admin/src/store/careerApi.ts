import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type CareerStatus = 'active' | 'inactive'

// One job
export interface ICareer {
  _id: string
  img?: string
  category: ILocalizedText
  jobTitle: ILocalizedText
  shortDesc: ILocalizedText
  location: ILocalizedText
  jobType: ILocalizedText
  experience: ILocalizedText
  salaryRange: ILocalizedText
  openings: ILocalizedText
  role: ILocalizedText
  responsibilities: ILocalizedText
  requirements: ILocalizedText
  Skills: { lable: ILocalizedText }[]
  whatWeOffer: { lable: ILocalizedText }[]
  status: CareerStatus
}

export interface ICareerList {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  careerList: ICareer[]
  createdAt: string
  updatedAt: string
}

interface CareerResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE / UPDATE section  (POST /career, PUT /career/:id)
 *   title[en|ar], highlightText[en|ar], subTitle[en|ar]
 *   (update: send only what changed)
 *
 * ADD job  (POST /career/:id/career)
 *   category, jobTitle, shortDesc, location, jobType, experience,
 *   salaryRange, openings, role, responsibilities, requirements  -> each [en|ar]
 *   Skills[0][lable][en|ar], whatWeOffer[0][lable][en|ar]
 *   img (File, optional), status ('active' | 'inactive', optional)
 *
 * UPDATE job  (PATCH /career/:id/career/:careerId)
 *   any of the fields above; img (File) replaces the image, img = '' removes it
 */

export const careerApi = createApi({
  reducerPath: 'careerApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      // don't set Content-Type: the browser adds the FormData boundary
      return headers
    },
  }),

  tagTypes: ['Career'],

  endpoints: (builder) => ({
    // careerStatus: 'active' returns only active jobs, use it on the public site
    getCareers: builder.query<ICareerList[], { careerStatus?: CareerStatus } | void>({
      query: (args) => ({
        url: '/career',
        params: args?.careerStatus ? { careerStatus: args.careerStatus } : undefined,
      }),
      transformResponse: (response: CareerResponse<ICareerList[]>) => response.data ?? [],
      providesTags: (result) => [...(result ?? []).map(({ _id }) => ({ type: 'Career' as const, id: _id })), { type: 'Career' as const, id: 'LIST' }],
    }),

    // single section
    getCareerById: builder.query<ICareerList, { id: string; careerStatus?: CareerStatus }>({
      query: ({ id, careerStatus }) => ({
        url: `/career/${id}`,
        params: careerStatus ? { careerStatus } : undefined,
      }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Career', id }],
    }),

    // single job (details page)
    getCareerPost: builder.query<ICareer, { id: string; careerId: string }>({
      query: ({ id, careerId }) => `/career/${id}/career/${careerId}`,
      transformResponse: (response: CareerResponse<ICareer>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Career', id }],
    }),

    // create section
    createCareer: builder.mutation<ICareerList, FormData>({
      query: (body) => ({ url: '/career', method: 'POST', body }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      invalidatesTags: [{ type: 'Career', id: 'LIST' }],
    }),

    // update section text
    updateCareer: builder.mutation<ICareerList, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/career/${id}`, method: 'PUT', body: data }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Career', id },
        { type: 'Career', id: 'LIST' },
      ],
    }),

    // delete section (and all its images)
    deleteCareer: builder.mutation<ICareerList, string>({
      query: (id) => ({ url: `/career/${id}`, method: 'DELETE' }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Career', id },
        { type: 'Career', id: 'LIST' },
      ],
    }),

    // add one job
    addCareerPost: builder.mutation<ICareerList, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/career/${id}/career`, method: 'POST', body: data }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Career', id },
        { type: 'Career', id: 'LIST' },
      ],
    }),

    // update one job
    updateCareerPost: builder.mutation<ICareerList, { id: string; careerId: string; data: FormData }>({
      query: ({ id, careerId, data }) => ({ url: `/career/${id}/career/${careerId}`, method: 'PATCH', body: data }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Career', id },
        { type: 'Career', id: 'LIST' },
      ],
    }),

    // delete one job
    deleteCareerPost: builder.mutation<ICareerList, { id: string; careerId: string }>({
      query: ({ id, careerId }) => ({ url: `/career/${id}/career/${careerId}`, method: 'DELETE' }),
      transformResponse: (response: CareerResponse<ICareerList>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Career', id },
        { type: 'Career', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetCareersQuery,
  useGetCareerByIdQuery,
  useGetCareerPostQuery,
  useCreateCareerMutation,
  useUpdateCareerMutation,
  useDeleteCareerMutation,
  useAddCareerPostMutation,
  useUpdateCareerPostMutation,
  useDeleteCareerPostMutation,
} = careerApi
