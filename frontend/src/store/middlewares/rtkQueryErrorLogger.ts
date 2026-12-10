import { isFulfilled, isRejectedWithValue, type Middleware } from "@reduxjs/toolkit";
import { toast } from "sonner";

export const rtkQueryFeedbackMiddleware: Middleware = () => next => action => {
    if (isRejectedWithValue(action)) {
        // 
        const errorMessage = (action.payload as any)?.data?.message || "Ocorreu um erro inesperado"  // eslint-disable-line

        toast.error(errorMessage)
    }

    if (isFulfilled(action) && (action as any).meta?.arg?.type === 'mutation') { // eslint-disable-line
        toast.success('Operação realizada com sucesso!')
    }

    return next(action)
}