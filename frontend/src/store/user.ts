import type { AuthResponse, AuthUserResponse } from "@/lib/types";
import { createSlice } from "@reduxjs/toolkit";
import { baseApi } from "./api";
import { redirect } from "react-router";


function getLocalStorageByKey(): AuthResponse {
    const data = window.localStorage.getItem('FianceLar@user')
    const access_token = window.localStorage.getItem('FianceLar@access_token')

    if (!data || !access_token) {
        redirect('/login')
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
    const user: AuthResponse['user'] = JSON.parse(data)


    return {
        access_token,
        user
    }
}

const initialState: AuthResponse = {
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
            redirect('/login')
        },
        updatedUserLocal: (state, { payload }: { payload: { key: keyof AuthUserResponse, value: AuthUserResponse[keyof AuthUserResponse] } }) => {
            Object.assign(state.user, { [payload.key]: payload.value })
            window.localStorage.setItem('FianceLar@user', JSON.stringify(state.user))
        }
    },
    extraReducers(builder) {
        builder.addMatcher(
            authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
                state.access_token = payload.access_token
                state.user = payload.user
                window.localStorage.setItem('FianceLar@access_token', payload.access_token)
                window.localStorage.setItem('FianceLar@user', JSON.stringify(payload.user))
            }
        )
        builder.addMatcher(
            authApi.endpoints.register.matchFulfilled, () => {
                redirect('/login')
            }
        )
    },
})

export const { logout, updatedUserLocal } = slice.actions
export default slice.reducer

export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation<AuthResponse, { email: string, password: string }>({
            query: (payload) => ({
                url: 'auth/signin',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ["auth"]
        }),
        register: builder.mutation<AuthUserResponse, { name: string, email: string, password: string }>({
            query: (payload) => ({
                url: 'auth/signup',
                method: 'POST',
                body: payload
            }),
            invalidatesTags: ["auth"]
        })
    })
})


export const { useLoginMutation, useRegisterMutation } = authApi