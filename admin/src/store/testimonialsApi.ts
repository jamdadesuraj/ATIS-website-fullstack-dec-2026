import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type ReviewStatus = 'active' | 'inactive'

// One review card
export interface IReview {
  _id: string
  img?: string
  name: ILocalizedText
  designation: ILocalizedText
  desc: ILocalizedText
  starRating: number // 1 to 5
  status: ReviewStatus
}

export interface ITestimonials {
  _id: string
  title: ILocalizedText
  highlightText: ILocalizedText // coloured words
  subTitle: ILocalizedText
  reviewList: IReview[] // the review cards
  createdAt: string
  updatedAt: string
}

interface TestimonialsResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/*
 * FormData fields expected by the backend:
 *
 * CREATE  (POST /testimonials)  -> text only, add reviews afterwards
 *   title[en], title[ar]
 *   highlightText[en], highlightText[ar]
 *   subTitle[en], subTitle[ar]
 *
 * UPDATE  (PUT /testimonials/:id)  -> text only, send only what changed
 *   title[...] / highlightText[...] / subTitle[...]
 *
 * ADD REVIEW  (POST /testimonials/:id/reviews)
 *   name[en], name[ar]
 *   designation[en], designation[ar]
 *   desc[en], desc[ar]             (min 5 characters)
 *   starRating                     (whole number 1 to 5, sent as a string)
 *   status                         ('active' | 'inactive', optional, defaults to 'active')
 *   img                            (File, optional)
 *
 * UPDATE ONE REVIEW  (PATCH /testimonials/:id/reviews/:reviewId)  -> send only what changed
 *   name[...] / designation[...] / desc[...] / starRating / status / img (File)
 */

export const testimonialsApi = createApi({
  reducerPath: 'testimonialsApi',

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

  tagTypes: ['Testimonials'],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active reviews, use it on the public site)
    getTestimonials: builder.query<ITestimonials[], { status?: ReviewStatus } | void>({
      query: (args) => ({
        url: '/testimonials',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: TestimonialsResponse<ITestimonials[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Testimonials' as const, id: _id })), { type: 'Testimonials' as const, id: 'LIST' }]
          : [{ type: 'Testimonials' as const, id: 'LIST' }],
    }),

    // single
    getTestimonialsById: builder.query<ITestimonials, { id: string; status?: ReviewStatus }>({
      query: ({ id, status }) => ({
        url: `/testimonials/${id}`,
        method: 'GET',
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: 'Testimonials', id }],
    }),

    // create section (text only)
    createTestimonials: builder.mutation<ITestimonials, FormData>({
      query: (formData) => ({
        url: '/testimonials',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      invalidatesTags: [{ type: 'Testimonials', id: 'LIST' }],
    }),

    // update section text
    updateTestimonials: builder.mutation<ITestimonials, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/testimonials/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Testimonials', id },
        { type: 'Testimonials', id: 'LIST' },
      ],
    }),

    // delete section (and all its reviews)
    deleteTestimonials: builder.mutation<ITestimonials, string>({
      query: (id) => ({
        url: `/testimonials/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Testimonials', id },
        { type: 'Testimonials', id: 'LIST' },
      ],
    }),

    // add one review to a section
    addReview: builder.mutation<ITestimonials, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/testimonials/${id}/reviews`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Testimonials', id },
        { type: 'Testimonials', id: 'LIST' },
      ],
    }),

    // change one review (text, rating, status and/or image)
    updateReview: builder.mutation<ITestimonials, { id: string; reviewId: string; data: FormData }>({
      query: ({ id, reviewId, data }) => ({
        url: `/testimonials/${id}/reviews/${reviewId}`,
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Testimonials', id },
        { type: 'Testimonials', id: 'LIST' },
      ],
    }),

    // remove one review
    deleteReview: builder.mutation<ITestimonials, { id: string; reviewId: string }>({
      query: ({ id, reviewId }) => ({
        url: `/testimonials/${id}/reviews/${reviewId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TestimonialsResponse<ITestimonials>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Testimonials', id },
        { type: 'Testimonials', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetTestimonialsQuery,
  useGetTestimonialsByIdQuery,
  useCreateTestimonialsMutation,
  useUpdateTestimonialsMutation,
  useDeleteTestimonialsMutation,
  useAddReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = testimonialsApi
