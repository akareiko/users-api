import { Request } from 'express'

export interface JwtPayload {
    sub: number
    jti?: string
}

export type AuthenticatedRequest = Request & {user: JwtPayload}