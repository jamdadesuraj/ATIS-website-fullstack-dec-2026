import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const MAX_IMAGES = 10;

// =====================================================
// TYPES (mirror services.interface.ts on the backend)
// =====================================================

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IIncludes {
  label: ILocalizedText;
}

export interface IStrategy {
  title: ILocalizedText;
  img: string;
}

// One service card inside the section
export interface IService {
  _id: string;

  img: string;
  serviceName: ILocalizedText;
  subTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  desc?: ILocalizedText; // HTML from a rich-text editor
  includes: IIncludes[];
  StrategyTitle: ILocalizedText;
  StrategySubTitle: ILocalizedText;
  Strategy: IStrategy[];
  isDeleted: boolean;
  createdAt: string; // Date is serialized as a string in JSON
  updatedAt: string;
}

// The Services section: heading text + list of services
export interface IServices {
  _id: string;

  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
  service: IService[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// Section body is plain JSON (no uploads)
export interface IServicesSectionInput {
  title: ILocalizedText;
  highlightText: ILocalizedText;
  subTitle: ILocalizedText;
}

export type IServicesSectionUpdate = {
  title?: Partial<ILocalizedText>;
  highlightText?: Partial<ILocalizedText>;
  subTitle?: Partial<ILocalizedText>;
  isDeleted?: boolean;
};

// =====================================================
// API RESPONSE
// =====================================================

export interface ServicesResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// =====================================================
// SERVICES API
// =====================================================

export const servicesApi = createApi({
  reducerPath: "servicesApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["ServicesSection", "Service"],

  endpoints: (builder) => ({
    /* =====================  SECTION  ===================== */

    // GET SECTION (title, highlightText, subTitle + services). null if not created yet
    getServices: builder.query<IServices | null, void>({
      query: () => ({
        url: "/services",
        method: "GET",
      }),

      transformResponse: (
        response: ServicesResponse<IServices | null>,
      ): IServices | null => response.data ?? null,

      providesTags: (result) => [
        { type: "ServicesSection" as const, id: "SECTION" },
        ...(result?.service ?? []).map((s) => ({
          type: "Service" as const,
          id: s._id,
        })),
      ],
    }),

    /* =====================  SERVICE ITEMS  ===================== */

    // GET ONE SERVICE
    getServiceById: builder.query<IService, string>({
      query: (serviceId) => ({
        url: `/services/service/${serviceId}`,
        method: "GET",
      }),

      transformResponse: (response: ServicesResponse<IService>): IService =>
        response.data,

      providesTags: (_result, _error, serviceId) => [
        { type: "Service", id: serviceId },
      ],
    }),
  }),
});

// =====================================================
// EXPORT HOOKS
// =====================================================

export const { useGetServicesQuery, useGetServiceByIdQuery } = servicesApi;
