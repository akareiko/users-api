import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common"
import { DatabaseError } from "pg"
import type { Response } from 'express'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost): void {
        const response = host.switchToHttp().getResponse<Response>()

        if (exception instanceof HttpException) {
            const exceptionResponse = exception.getResponse()
            let message: string | string[]
            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse
            } else {
                message = (exceptionResponse as {message: string | string[] }).message
            }
            response.status(exception.getStatus()).json({statusCode: exception.getStatus(), message: message})
        } else if (exception instanceof DatabaseError && exception.code === '23505') {
            response.status(409).json({statusCode: 409, message: 'Resource already exists'})
        } else {
            console.error(exception)
            response.status(500).json({statusCode: 500, message: 'Internal server error'})
        }
    }
}