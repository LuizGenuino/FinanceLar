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
        postInviteByEmail: builder.mutation<null, { email: string }>({
            query: (payload) => ({
                url: 'invite/email',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['invite']
        }),
        postInviteByCode: builder.mutation<null, { code: string }>({
            query: (payload) => ({
                url: 'invite/code',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ['invite']
        }),
        postAcceptInvite: builder.mutation<null, { id: number }>({
            query: (payload) => ({
                url: 'invite/accept/' + payload?.id,
                method: 'POST',
            }),
            invalidatesTags: ['invite']
        }),

        postRejectInvite: builder.mutation<null, { id: number }>({
            query: (payload) => ({
                url: 'invite/reject/' + payload?.id,
                method: 'POST',
            }),
            invalidatesTags: ['invite']
        }),

        postCancelInvite: builder.mutation<null, { id: number }>({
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