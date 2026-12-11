import { isFulfilled, isRejectedWithValue, type Middleware, type MiddlewareAPI } from "@reduxjs/toolkit";
import { toast } from "sonner";
import { logout } from "../user";

export const rtkQueryFeedbackMiddleware: Middleware = ({ dispatch }: MiddlewareAPI) => next => action => {
    console.group('aqui')
    console.log(action)
    console.groupEnd()
    if (isRejectedWithValue(action)) {

        if ((action.payload as any)?.status === 401) {// eslint-disable-line 
            dispatch(logout())
        }

        const errorMessage = (action.payload as any)?.data?.message || "Ocorreu um erro inesperado"  // eslint-disable-line
        toast.error(errorMessage)
    }

    if (isFulfilled(action) && (action as any).meta?.arg?.type === 'mutation') { // eslint-disable-line
        toast.success('Operação realizada com sucesso!')
    }

    return next(action)
}