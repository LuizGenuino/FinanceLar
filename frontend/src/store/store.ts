import { combineReducers, configureStore } from '@reduxjs/toolkit'
import api from './api'
import user from './user'

const reducer = combineReducers({ api: api.reducer, user })

export const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(api.middleware)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store