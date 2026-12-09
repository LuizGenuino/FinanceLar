import { createSlice } from "@reduxjs/toolkit"
import type { RootState } from "./store"

export type CounterState = {
    value: number
}

const initialState: CounterState = {
    value: 0
}

const slice = createSlice({
    name: 'counter',
    initialState,
    reducers: {
        increment: state => {
            state.value++
        },
        decrement: state => {
            state.value--
        }
    }
})

export const { increment, decrement } = slice.actions

export const selectCount = (state: RootState) => state.counter.value

export default slice.reducer