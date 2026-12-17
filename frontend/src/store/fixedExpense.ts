import type { FamilyFixedOperationResponse } from "@/lib/types";
import { baseApi } from "./api";



export const fixedExpenseApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFixedExpenseById: builder.query<FamilyFixedOperationResponse, { id: number | null }>({
            query: (payload) => ({
                url: '/fixed-expense/' + payload?.id,
                method: 'GET',
            }),
            providesTags: ["fixedExpense"]
        }),
        postFixedExpense: builder.mutation<FamilyFixedOperationResponse, { description: string, amount: number }>({
            query: (payload) => ({
                url: 'fixed-expense',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['fixedExpense']
        }),
        patchFixedExpense: builder.mutation<FamilyFixedOperationResponse, { id: number, data: { description?: string, amount?: number } }>({
            query: (payload) => ({
                url: 'fixed-expense/' + payload?.id,
                method: 'PATCH',
                body: payload.data
            }),
            invalidatesTags: ['fixedExpense']
        }),
        deleteFixedExpenseById: builder.mutation<FamilyFixedOperationResponse, { id: number | null }>({
            query: (payload) => ({
                url: '/fixed-expense/' + payload?.id,
                method: 'DELETE',
            }),
            invalidatesTags: ["fixedExpense"]
        }),
    })
})

export const { useDeleteFixedExpenseByIdMutation, useGetFixedExpenseByIdQuery, usePatchFixedExpenseMutation, usePostFixedExpenseMutation } = fixedExpenseApi