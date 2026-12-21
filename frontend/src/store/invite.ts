import { baseApi } from "./api";
import type { StatusInviteType,  InviteResponse } from '../lib/types'
import { createSlice } from "@reduxjs/toolkit";


const invites: InviteResponse[] = []

const slice = createSlice({
    name: 'invite',
    initialState: {
        invites
    },
    reducers: {
        clearInvite: (state) => {
            state.invites = []

        }
    },
    extraReducers(builder) {
        builder.addMatcher(
            inviteApi.endpoints.getInvite.matchFulfilled, (state, { payload }) => {
                state.invites = payload
            }
        )
    },
})

export const { clearInvite } = slice.actions
export default slice.reducer



export const inviteApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getInvite: builder.query<InviteResponse[], { status: StatusInviteType[] } | null>({
            query: (payload) => ({
                url: `invite${payload && payload.status ? '?status=' + payload.status : ''}`,
                method: 'GET',
            }),
            providesTags: ["invite"]
        }),
        postInviteByEmail: builder.mutation<{ message: string }, { email: string }>({
            query: (payload) => ({
                url: 'invite/email',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['invite']
        }),
        postInviteByCode: builder.mutation<{ message: string }, { inviteCode: string }>({
            query: (payload) => ({
                url: 'invite/code',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['invite']
        }),
        postAcceptInvite: builder.mutation<{ message: string, familyId: string }, { id: number }>({
            query: (payload) => ({
                url: 'invite/accept/' + payload?.id,
                method: 'POST',
            }),
            invalidatesTags: ['invite']
        }),

        postRejectInvite: builder.mutation<{ message: string }, { id: number }>({
            query: (payload) => ({
                url: 'invite/reject/' + payload?.id,
                method: 'POST',
            }),
            invalidatesTags: ['invite']
        }),

        postCancelInvite: builder.mutation<{ message: string }, { id: number }>({
            query: (payload) => ({
                url: 'invite/cancel/' + payload?.id,
                method: 'POST',
            }),
            invalidatesTags: ['invite']
        }),

    })
})

export const { useGetInviteQuery, usePostAcceptInviteMutation, usePostCancelInviteMutation,
    usePostInviteByCodeMutation, usePostInviteByEmailMutation, usePostRejectInviteMutation } = inviteApi