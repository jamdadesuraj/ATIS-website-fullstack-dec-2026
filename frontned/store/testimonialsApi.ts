import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type ReviewStatus = "active" | "inactive";

// One review card
export interface IReview {
  _id: string;
  img?: string;
  name: ILocalizedText;
  designation: ILocalizedText;
  desc: ILocalizedText;
  starRating: number; // 1 to 5
  status: ReviewStatus;
}

export interface ITestimonials {
  _id: string;
  title: ILocalizedText;
  highlightText: ILocalizedText; // coloured words
  subTitle: ILocalizedText;
  reviewList: IReview[]; // the review cards
  createdAt: string;
  updatedAt: string;
}

interface TestimonialsResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const testimonialsApi = createApi({
  reducerPath: "testimonialsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Testimonials"],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active reviews, use it on the public site)
    getTestimonials: builder.query<
      ITestimonials[],
      { status?: ReviewStatus } | void
    >({
      query: (args) => ({
        url: "/testimonials",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: TestimonialsResponse<ITestimonials[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Testimonials" as const,
                id: _id,
              })),
              { type: "Testimonials" as const, id: "LIST" },
            ]
          : [{ type: "Testimonials" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetTestimonialsQuery } = testimonialsApi;
