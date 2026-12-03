
import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpStatus,
} from '@nestjs/common'
import { Prisma } from '../../generated/prisma/client.js'


@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
    catch(
        exception: Prisma.PrismaClientKnownRequestError,
        host: ArgumentsHost,
    ) {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse()

        let status = HttpStatus.INTERNAL_SERVER_ERROR
        let message = 'Database operation failed.'

        switch (exception.code) {
            case 'P2002': {
                status = HttpStatus.CONFLICT
                message = 'A record with this value already exists.'
                break
            }

            case 'P2025': {
                status = HttpStatus.NOT_FOUND
                message = 'Record not found.'
                break
            }

            case 'P2003': {
                status = HttpStatus.CONFLICT
                message = 'Related record constraint violation.'
                break
            }

            case 'P2014': {
                status = HttpStatus.CONFLICT
                message = 'The operation violates a relation constraint.'
                break
            }

            case 'P2034': {
                status = HttpStatus.CONFLICT
                message = 'Transaction conflict. Please try again.'
                break
            }

            default: {
                status = HttpStatus.INTERNAL_SERVER_ERROR
                message = 'An unexpected database error occurred.'
            }
        }

        response.status(status).json({
            statusCode: status,
            message,
        })
    }
}
