import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

// One stat, e.g. { value: '500+', label: { en: 'Software Developed', ar: '...' } }
export interface ICounter {
  value: string;
  label: ILocalizedText;
}

export type HomeBannerStatus = "active" | "inactive";

export interface IHomeBanner {
  _id: string;
  subTitle: ILocalizedText; // small top text: "AL THARWANEYA INTEGRATED SOLUTIONS"
  title: ILocalizedText; // "We Are Here to Grow Your Business"
  highlightText: ILocalizedText; // coloured word: "Exponentially"
  shortDesc: ILocalizedText; // paragraph under the heading
  slidingText: ILocalizedText; // big marquee text at the bottom
  counters: ICounter[]; // 500+ / 13+ / 200+ / 99.9%
  bgVideo?: string; // background image or video URL
  bannerVideo?: string; // right-side image or video URL
  status: HomeBannerStatus;
  createdAt: string;
  updatedAt: string;
}

interface HomeBannerResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const homeBannerApi = createApi({
  reducerPath: "homeBannerApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["HomeBanner"],

  endpoints: (builder) => ({
    // list (optionally filter by status)
    getHomeBanner: builder.query<
      IHomeBanner[],
      { status?: HomeBannerStatus } | void
    >({
      query: (args) => ({
        url: "/home-banner",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: HomeBannerResponse<IHomeBanner[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "HomeBanner" as const,
                id: _id,
              })),
              { type: "HomeBanner" as const, id: "LIST" },
            ]
          : [{ type: "HomeBanner" as const, id: "LIST" }],
    }),

    // single
    getHomeBannerById: builder.query<IHomeBanner, string>({
      query: (id) => `/home-banner/${id}`,
      transformResponse: (response: HomeBannerResponse<IHomeBanner>) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: "HomeBanner", id }],
    }),
  }),
});

export const { useGetHomeBannerQuery, useGetHomeBannerByIdQuery } =
  homeBannerApi;
