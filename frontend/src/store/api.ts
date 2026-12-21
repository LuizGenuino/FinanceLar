import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'


export const baseApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
        prepareHeaders(headers, { getState }) {
            const token = (getState() as any)?.user?.access_token || '' // eslint-disable-line 
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
        },
    }),
    tagTypes: ['auth', 'budget', 'family', 'fixedExpense', 'fixedIncome', 'transaction', 'user', 'invite'],
    endpoints: () => ({})
})
