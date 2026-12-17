import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

// one of the multiple titles shown over the video
export interface IIntroText {
  title: ILocalizedText;
}

export interface IIntroVideo {
  _id: string;
  text: IIntroText[];
  bgVideo?: string; // background video URL
  createdAt: string;
  updatedAt: string;
}

interface IntroVideoResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const introVideoApi = createApi({
  reducerPath: "introVideoApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["IntroVideo"],

  endpoints: (builder) => ({
    // list
    getIntroVideo: builder.query<IIntroVideo[], void>({
      query: () => ({
        url: "/intro-video",
        method: "GET",
      }),

      transformResponse: (response: IntroVideoResponse<IIntroVideo[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "IntroVideo" as const,
                id: _id,
              })),
              { type: "IntroVideo" as const, id: "LIST" },
            ]
          : [{ type: "IntroVideo" as const, id: "LIST" }],
    }),

    // single
    getIntroVideoById: builder.query<IIntroVideo, string>({
      query: (id) => `/intro-video/${id}`,
      transformResponse: (response: IntroVideoResponse<IIntroVideo>) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: "IntroVideo", id }],
    }),
  }),
});

export const { useGetIntroVideoQuery, useGetIntroVideoByIdQuery } =
  introVideoApi;
