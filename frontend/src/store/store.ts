import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { baseApi } from './api'
import user from './user'
import { rtkQueryFeedbackMiddleware } from './middlewares/rtkQueryErrorLogger'

const reducer = combineReducers({ api: baseApi.reducer, user })

export const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware).concat(rtkQueryFeedbackMiddleware)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store