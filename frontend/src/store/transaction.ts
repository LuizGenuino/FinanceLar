import type { FamilyTransactionResponse, RegisterTransactionForm } from "@/lib/types";
import { createSlice } from "@reduxjs/toolkit";
import { baseApi } from "./api";

const initialState: FamilyTransactionResponse = {
    id: null,
    description: "",
    amount: 0,
    type: 'EXPENSE',
    date: "",
    userId: null,
    familyId: null,
}

const slice = createSlice({
    name: 'transaction',
    initialState,
    reducers: {
        clearTransaction: state => {
            state.id = null
            state.description = ""
            state.amount = 0
            state.type = 'EXPENSE'
            state.date = ""
            state.userId = null
            state.familyId = null
        }
    },
    extraReducers(builder) {
        builder.addMatcher(
            transactionApi.endpoints.postTransaction.matchFulfilled, (state, { payload }) => {
                state.id = payload.id
                state.description = payload.description
                state.amount = payload.amount
                state.type = payload.type
                state.date = payload.date
                state.userId = payload.userId
                state.familyId = payload.familyId
            }
        )
    },

})

export const { clearTransaction } = slice.actions

export default slice.reducer


export const transactionApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        postTransaction: builder.mutation<FamilyTransactionResponse, RegisterTransactionForm>({
            query: (payload) => ({
                url: 'transaction',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['transaction']
        })
    })
})

export const { usePostTransactionMutation } = transactionApi