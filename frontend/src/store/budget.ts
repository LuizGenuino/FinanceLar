import type { FamilyBudgetResponse } from "@/lib/types";
import { createSlice } from "@reduxjs/toolkit";
import { baseApi } from "./api";

const initialState: FamilyBudgetResponse = {
    id: null,
    familyId: null,
    fixedLimit: null,
    variableLimit: null
}

const slice = createSlice({
    name: 'budget',
    initialState,
    reducers: {
        clearBudget: state => {
            state.id = null
            state.familyId = null
            state.fixedLimit = null
            state.variableLimit = null
        }
    },
    extraReducers(builder) {
        builder.addMatcher(
            budgetApi.endpoints.postBudget.matchFulfilled, (state, { payload }) => {
                state.id = payload.id
                state.familyId = payload.familyId
                state.fixedLimit = payload.fixedLimit
                state.variableLimit = payload.variableLimit
            }
        )
        builder.addMatcher(
            budgetApi.endpoints.patchBudget.matchFulfilled, (state, { payload }) => {
                state.id = payload.id
                state.familyId = payload.familyId
                state.fixedLimit = payload.fixedLimit
                state.variableLimit = payload.variableLimit
            }
        )
    },

})

export const { clearBudget } = slice.actions

export default slice.reducer


export const budgetApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        postBudget: builder.mutation<FamilyBudgetResponse, { variableLimit: number, fixedLimit: number }>({
            query: (payload) => ({
                url: 'budget',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['budget']
        }),
        patchBudget: builder.mutation<FamilyBudgetResponse, { id: number, data: { variableLimit?: number, fixedLimit?: number } }>({
            query: (payload) => ({
                url: 'budget/' + payload?.id,
                method: 'PATCH',
                body: payload.data
            }),
            invalidatesTags: ['budget']
        }),
    })
})

export const { usePostBudgetMutation, usePatchBudgetMutation } = budgetApi