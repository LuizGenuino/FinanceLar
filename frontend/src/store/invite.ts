import { baseApi } from "./api";



export const inviteApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getInvite: builder.query({
            query: () => ({
                url: 'invite',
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
        postInviteByCode: builder.mutation<{ message: string }, { code: string }>({
            query: (payload) => ({
                url: 'invite/code',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['invite']
        }),
        postAcceptInvite: builder.mutation<{ message: string }, { id: number }>({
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