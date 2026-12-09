import { CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { AuthenticatedRequest, JwtPayload } from "./jwt-payload.js";
import { ConfigService } from "@nestjs/config";
import type { Env } from "../config/env.schema.js";
import { Injectable } from "@nestjs/common";

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService, private readonly config: ConfigService<Env, true>) {}
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
        const [type, token] = request.headers.authorization?.split(' ') ?? []
        if(type !== 'Bearer' || !token) throw new UnauthorizedException()
        try {
            request.user = await this.jwtService.verifyAsync<JwtPayload>(token, {
                secret: this.config.get('JWT_ACCESS_SECRET', {infer: true})
            })
        } catch {
            throw new UnauthorizedException()
        }
        return true
    }
}