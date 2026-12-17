import type { FamilyFixedOperationResponse } from "@/lib/types";
import { baseApi } from "./api";



export const fixedIncomeApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFixedIncomeById: builder.query<FamilyFixedOperationResponse, { id: number | null }>({
            query: (payload) => ({
                url: '/fixed-income/' + payload?.id,
                method: 'GET',
            }),
            providesTags: ["fixedIncome"]
        }),
        postFixedIncome: builder.mutation<FamilyFixedOperationResponse, { description: string, amount: number }>({
            query: (payload) => ({
                url: 'fixed-income',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['fixedIncome']
        }),
        patchFixedIncome: builder.mutation<FamilyFixedOperationResponse, { id: number, data: { description?: string, amount?: number } }>({
            query: (payload) => ({
                url: 'fixed-income/' + payload?.id,
                method: 'PATCH',
                body: payload.data
            }),
            invalidatesTags: ['fixedIncome']
        }),
        deleteFixedIncomeById: builder.mutation<FamilyFixedOperationResponse, { id: number | null }>({
            query: (payload) => ({
                url: '/fixed-income/' + payload?.id,
                method: 'DELETE',
            }),
            invalidatesTags: ["fixedIncome"]
        }),
    })
})

export const { useDeleteFixedIncomeByIdMutation, useGetFixedIncomeByIdQuery, usePatchFixedIncomeMutation, usePostFixedIncomeMutation } = fixedIncomeApi