import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type MemberStatus = "active" | "inactive";

// One team member card
export interface ITeamMember {
  _id: string;
  img?: string;
  designation: ILocalizedText;
  name: ILocalizedText;
  shortDesc: ILocalizedText;
  status: MemberStatus;
}

export interface ITeam {
  _id: string;
  badge: ILocalizedText;
  title: ILocalizedText;
  highlightText: ILocalizedText; // coloured words
  subTitle: ILocalizedText;
  ledershipList: ITeamMember[]; // the member cards (field name kept from the backend)
  createdAt: string;
  updatedAt: string;
}

interface TeamResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const teamApi = createApi({
  reducerPath: "teamApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Team"],

  endpoints: (builder) => ({
    // list (status: 'active' returns only active members, use it on the public site)
    getTeam: builder.query<ITeam[], { status?: MemberStatus } | void>({
      query: (args) => ({
        url: "/our-team",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),

      transformResponse: (response: TeamResponse<ITeam[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({ type: "Team" as const, id: _id })),
              { type: "Team" as const, id: "LIST" },
            ]
          : [{ type: "Team" as const, id: "LIST" }],
    }),

    // single
    getTeamById: builder.query<ITeam, { id: string; status?: MemberStatus }>({
      query: ({ id, status }) => ({
        url: `/our-team/${id}`,
        method: "GET",
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: TeamResponse<ITeam>) => response.data,
      providesTags: (_result, _error, { id }) => [{ type: "Team", id }],
    }),
  }),
});

export const { useGetTeamQuery, useGetTeamByIdQuery } = teamApi;
