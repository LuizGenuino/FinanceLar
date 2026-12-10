import type { authResponse } from "@/lib/types";
import { createSlice } from "@reduxjs/toolkit";
import { baseApi } from "./api";
import { redirect } from "react-router";


function getLocalStorageByKey(): authResponse {
    const data = window.localStorage.getItem('FianceLar@user')
    const access_token = window.localStorage.getItem('FianceLar@access_token')

    if (!data || !access_token) {
        return {
            access_token: '',
            user: {
                id: null,
                name: '',
                email: '',
                active: false,
                role: null,
                familyId: null
            }
        }
    }
    const user: authResponse['user'] = JSON.parse(data)


    return {
        access_token,
        user
    }
}

const initialState: authResponse = {
    ...getLocalStorageByKey()
}


const slice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        logout: (state) => {
            state.access_token = ''
            state.user = {
                id: null,
                name: '',
                email: '',
                active: false,
                role: null,
                familyId: null
            }
            window.localStorage.removeItem('FianceLar@access_token')
            window.localStorage.removeItem('FianceLar@user')
        }
    },
    extraReducers(builder) {
        builder.addMatcher(
            authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
                state.access_token = payload.access_token
                state.user = payload.user
                window.localStorage.setItem('FianceLar@access_token', JSON.stringify(payload.user))
                window.localStorage.setItem('FianceLar@user', payload.access_token)
                redirect('/login')
            }
        )
    },
})

export default slice.reducer

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation<authResponse, { email: string, password: string }>({
            query: (payload) => ({
                url: 'auth/signin',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ["auth"]
        })
    })
})

export const { logout } = slice.actions

export const { useLoginMutation } = authApi