import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { baseApi } from './api'
import { rtkQueryFeedbackMiddleware } from './middlewares/rtkQueryErrorLogger'
import user from './user'
import family from './family'
import transaction from './transaction'
import budget from './budget'
import invite from './invite'

const reducer = combineReducers({ api: baseApi.reducer, user, family, transaction, budget, invite })

export const store = configureStore({
    reducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware).concat(rtkQueryFeedbackMiddleware)
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store