import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type AwardStatus = "active" | "inactive";

// One award card
export interface IAward {
  _id: string;
  yr: ILocalizedText;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  status: AwardStatus;
}

export interface IAwards {
  _id: string;
  title: ILocalizedText;
  highlightText: ILocalizedText; // coloured words
  subTitle: ILocalizedText;
  awardsList: IAward[]; // the award cards
  createdAt: string;
  updatedAt: string;
}

// ---------- Request payloads (JSON bodies) ----------

export type AwardInput = {
  yr: ILocalizedText;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  status?: AwardStatus;
};

export type CreateAwardsInput = {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  awardsList?: AwardInput[]; // optional: create the section with its awards
};

// send only what changed; either language can be sent alone
type PartialLocalized = Partial<ILocalizedText>;

export type UpdateAwardsInput = {
  title?: PartialLocalized;
  highlightText?: PartialLocalized;
  subTitle?: PartialLocalized;
};

export type UpdateAwardInput = {
  yr?: PartialLocalized;
  title?: PartialLocalized;
  subTitle?: PartialLocalized;
  status?: AwardStatus;
};

interface AwardsResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const awardsApi = createApi({
  reducerPath: "awardsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Awards"],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active awards, use it on the public site)
    getAwards: builder.query<IAwards[], { status?: AwardStatus } | void>({
      query: (args) => ({
        url: "/awards",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: AwardsResponse<IAwards[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Awards" as const,
                id: _id,
              })),
              { type: "Awards" as const, id: "LIST" },
            ]
          : [{ type: "Awards" as const, id: "LIST" }],
    }),

    // single
    getAwardsById: builder.query<IAwards, { id: string; status?: AwardStatus }>(
      {
        query: ({ id, status }) => ({
          url: `/awards/${id}`,
          method: "GET",
          params: status ? { status } : undefined,
        }),
        transformResponse: (response: AwardsResponse<IAwards>) => response.data,
        providesTags: (_result, _error, { id }) => [{ type: "Awards", id }],
      },
    ),
  }),
});

export const { useGetAwardsQuery, useGetAwardsByIdQuery } = awardsApi;
