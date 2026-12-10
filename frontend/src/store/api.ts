import type { authResponse } from '@/lib/types'
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const api = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000' }),
    endpoints: (builder) => ({
        login: builder.mutation<authResponse, { email: string, password: string }>({
            query: (payload) => ({
                url: 'auth/signin',
                method: 'POST',
                body: payload
            })
        })
    })
})


export const { useLoginMutation } = api

export default api