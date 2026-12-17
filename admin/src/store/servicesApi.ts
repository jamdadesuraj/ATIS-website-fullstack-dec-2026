import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

// =====================================================
// CONSTANTS
// =====================================================

export const MAX_IMAGES = 10

// =====================================================
// TYPES (mirror services.interface.ts on the backend)
// =====================================================

export interface ILocalizedText {
  en: string
  ar: string
}

export interface IIncludes {
  label: ILocalizedText
}

export interface IStrategy {
  title: ILocalizedText
  img: string
}

// One service card inside the section
export interface IService {
  _id: string

  img: string
  serviceName: ILocalizedText
  subTitle: ILocalizedText
  shortDesc: ILocalizedText
  desc?: ILocalizedText // HTML from a rich-text editor
  includes: IIncludes[]
  StrategyTitle: ILocalizedText
  StrategySubTitle: ILocalizedText
  Strategy: IStrategy[]
  isDeleted: boolean
  createdAt: string // Date is serialized as a string in JSON
  updatedAt: string
}

// The Services section: heading text + list of services
export interface IServices {
  _id: string

  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
  service: IService[]
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

// Section body is plain JSON (no uploads)
export interface IServicesSectionInput {
  title: ILocalizedText
  highlightText: ILocalizedText
  subTitle: ILocalizedText
}

export type IServicesSectionUpdate = {
  title?: Partial<ILocalizedText>
  highlightText?: Partial<ILocalizedText>
  subTitle?: Partial<ILocalizedText>
  isDeleted?: boolean
}

// =====================================================
// API RESPONSE
// =====================================================

export interface ServicesResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

// =====================================================
// SERVICES API
// =====================================================

export const servicesApi = createApi({
  reducerPath: 'servicesApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      // Don't manually set Content-Type when using FormData.
      // Browser automatically adds multipart/form-data boundary.

      return headers
    },
  }),

  tagTypes: ['ServicesSection', 'Service'],

  endpoints: (builder) => ({
    /* =====================  SECTION  ===================== */

    // GET SECTION (title, highlightText, subTitle + services). null if not created yet
    getServices: builder.query<IServices | null, void>({
      query: () => ({
        url: '/services',
        method: 'GET',
      }),

      transformResponse: (response: ServicesResponse<IServices | null>): IServices | null => response.data ?? null,

      providesTags: (result) => [
        { type: 'ServicesSection' as const, id: 'SECTION' },
        ...(result?.service ?? []).map((s) => ({ type: 'Service' as const, id: s._id })),
      ],
    }),

    // CREATE SECTION (JSON, only once)
    createServicesSection: builder.mutation<IServices, IServicesSectionInput>({
      query: (body) => ({
        url: '/services',
        method: 'POST',
        body,
      }),

      transformResponse: (response: ServicesResponse<IServices>): IServices => response.data,

      invalidatesTags: [{ type: 'ServicesSection', id: 'SECTION' }],
    }),

    // UPDATE SECTION (JSON, partial en/ar allowed)
    updateServicesSection: builder.mutation<IServices, IServicesSectionUpdate>({
      query: (body) => ({
        url: '/services',
        method: 'PUT',
        body,
      }),

      transformResponse: (response: ServicesResponse<IServices>): IServices => response.data,

      invalidatesTags: [{ type: 'ServicesSection', id: 'SECTION' }],
    }),

    /* =====================  SERVICE ITEMS  ===================== */

    // GET ONE SERVICE
    getServiceById: builder.query<IService, string>({
      query: (serviceId) => ({
        url: `/services/service/${serviceId}`,
        method: 'GET',
      }),

      transformResponse: (response: ServicesResponse<IService>): IService => response.data,

      providesTags: (_result, _error, serviceId) => [{ type: 'Service', id: serviceId }],
    }),

    // CREATE SERVICE (FormData: img + strategyImages + text, includes/Strategy as JSON strings)
    createService: builder.mutation<IService, FormData>({
      query: (formData) => ({
        url: '/services/service',
        method: 'POST',
        body: formData,
      }),

      transformResponse: (response: ServicesResponse<IService>): IService => response.data,

      invalidatesTags: [{ type: 'ServicesSection', id: 'SECTION' }],
    }),

    // UPDATE SERVICE (FormData: img + strategyImages + text)
    updateService: builder.mutation<IService, { serviceId: string; data: FormData }>({
      query: ({ serviceId, data }) => ({
        url: `/services/service/${serviceId}`,
        method: 'PUT',
        body: data,
      }),

      transformResponse: (response: ServicesResponse<IService>): IService => response.data,

      invalidatesTags: (_result, _error, { serviceId }) => [
        { type: 'Service', id: serviceId },
        { type: 'ServicesSection', id: 'SECTION' },
      ],
    }),

    // DELETE SERVICE
    deleteService: builder.mutation<IService, string>({
      query: (serviceId) => ({
        url: `/services/service/${serviceId}`,
        method: 'DELETE',
      }),

      transformResponse: (response: ServicesResponse<IService>): IService => response.data,

      invalidatesTags: (_result, _error, serviceId) => [
        { type: 'Service', id: serviceId },
        { type: 'ServicesSection', id: 'SECTION' },
      ],
    }),
  }),
})

// =====================================================
// EXPORT HOOKS
// =====================================================

export const {
  useGetServicesQuery,
  useCreateServicesSectionMutation,
  useUpdateServicesSectionMutation,
  useGetServiceByIdQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = servicesApi
