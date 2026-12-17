import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

/* -------------------------------- Types -------------------------------- */

export interface ILocalizedText {
  en: string
  ar: string
}

export interface IProcess {
  icon?: string
  title: ILocalizedText
  subTitle: ILocalizedText
  status: 'active' | 'inactive'
}

export interface IWorkProcess {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
  processList: IProcess[]
  createdAt: string
  updatedAt: string
}

export type IWorkProcessPayload = Pick<IWorkProcess, 'title' | 'highlightText' | 'subTitle' | 'processList'>

interface IApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/* ------------------------------ Constants ------------------------------ */

const TAG = 'WorkProcess' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

/* --------------------------------- API --------------------------------- */

export const workProcessApi = createApi({
  reducerPath: 'workProcessApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getWorkProcess: builder.query<IWorkProcess[], void>({
      query: () => 'work-process',
      transformResponse: (res: IApiResponse<IWorkProcess[]>) => res.data ?? [],
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    getWorkProcessById: builder.query<IWorkProcess, string>({
      query: (id) => `work-process/${id}`,
      transformResponse: unwrap<IWorkProcess>,
      providesTags: (_res, _err, id) => [{ type: TAG, id }],
    }),

    createWorkProcess: builder.mutation<IWorkProcess, IWorkProcessPayload>({
      query: (body) => ({ url: 'work-process', method: 'POST', body }),
      transformResponse: unwrap<IWorkProcess>,
      invalidatesTags: [LIST_TAG],
    }),

    updateWorkProcess: builder.mutation<IWorkProcess, { id: string; data: IWorkProcessPayload }>({
      query: ({ id, data }) => ({ url: `work-process/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<IWorkProcess>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteWorkProcess: builder.mutation<void, string>({
      query: (id) => ({ url: `work-process/${id}`, method: 'DELETE' }),
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const {
  useGetWorkProcessQuery,
  useGetWorkProcessByIdQuery,
  useCreateWorkProcessMutation,
  useUpdateWorkProcessMutation,
  useDeleteWorkProcessMutation,
} = workProcessApi
