import type { FamilyResponse } from "@/lib/types";
import { createSlice } from "@reduxjs/toolkit";
import { baseApi } from "./api";

const initialState: FamilyResponse = {
    id: null,
    name: '',
    active: false,
    inviteCode: '',
    budget: null,
    users: [],
    fixedExpenses: [],
    fixedIncomes: [],
    transactions: []
}

const slice = createSlice({
    name: 'family',
    initialState,
    reducers: {
        clearFamily: state => {
            state.id = null
            state.name = ''
            state.active = false
            state.inviteCode = ''
            state.budget = null
            state.users = []
            state.fixedExpenses = []
            state.fixedIncomes = []
            state.transactions = []
        }
    },
    extraReducers(builder) {
        builder.addMatcher(
            familyApi.endpoints.getFamilyById.matchFulfilled, (state, { payload }) => {
                state.id = payload.id
                state.name = payload.name
                state.active = payload.active
                state.inviteCode = payload.inviteCode
                state.budget = payload.budget
                state.users = payload.users
                state.fixedExpenses = payload.fixedExpenses
                state.fixedIncomes = payload.fixedIncomes
                state.transactions = payload.transactions
            }
        )
        builder.addMatcher(
            familyApi.endpoints.patchFamily.matchFulfilled, (state, { payload }) => {
                state.id = payload.id
                state.name = payload.name
                state.active = payload.active
                state.inviteCode = payload.inviteCode
                state.budget = payload.budget
                state.users = payload.users
                state.fixedExpenses = payload.fixedExpenses
                state.fixedIncomes = payload.fixedIncomes
                state.transactions = payload.transactions
            }
        )
    },

})

export const { clearFamily } = slice.actions

export default slice.reducer


export const familyApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getFamilyById: builder.query<FamilyResponse, { id: number | null }>({
            query: (payload) => ({
                url: '/family/' + payload?.id,
                method: 'GET',
            }),
            providesTags: ["family"]
        }),
        postFamily: builder.mutation<FamilyResponse, { name: string, inviteCode: string }>({
            query: (payload) => ({
                url: 'family',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['family']
        }),
        patchFamily: builder.mutation<FamilyResponse, { id: number, data: { name?: string, inviteCode?: string } }>({
            query: (payload) => ({
                url: 'family/' + payload?.id,
                method: 'PATCH',
                body: payload.data
            }),
            invalidatesTags: ['family']
        }),
    })
})

export const { useGetFamilyByIdQuery, usePostFamilyMutation, usePatchFamilyMutation } = familyApi