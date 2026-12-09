import { combineReducers, configureStore } from '@reduxjs/toolkit'
import counter from './counter'

const reducer = combineReducers({ counter })

export const store = configureStore({
    reducer
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store