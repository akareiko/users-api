import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from '../users/users.service.js'
import { CreateUserDto } from "../users/create-user.dto.js";
import type { PublicUser } from "../database/database.js";
import bcrypt from "bcrypt"
import { JwtService } from "@nestjs/jwt"
import { ConfigService } from "@nestjs/config"
import { RefreshTokensRepository } from "./refresh_tokens.repository.js";
import { JwtPayload } from "./jwt-payload.js";
import { createHash, randomUUID } from "crypto";
import { Env } from "../config/env.schema.js";

@Injectable()
export class AuthService {
    constructor(private readonly usersService: UsersService, private readonly jwtService: JwtService, private readonly refreshTokensRepository: RefreshTokensRepository, private readonly config: ConfigService<Env, true>) {}

    async register(user: CreateUserDto): Promise<PublicUser> {
        return this.usersService.create(user.login, user.password)
    }

    async login(dto: CreateUserDto): Promise<{accessToken: string, refreshToken: string}> {
        const user = await this.usersService.findByLoginWithHash(dto.login)
        if(user === undefined) throw new UnauthorizedException('Invalid login or password')
        const passwordMatches = await bcrypt.compare(dto.password, user.password_hash)
        if(!passwordMatches) throw new UnauthorizedException('Invalid login or password')
        const payload = {sub: user.id}
        const accessToken = await this.jwtService.signAsync<JwtPayload>(payload, {
            secret: this.config.get('JWT_ACCESS_SECRET', {infer: true}),
            expiresIn: this.config.get('JWT_ACCESS_EXPIRES_IN', {infer: true})
        })
        const refreshPayload = {...payload, jti: randomUUID()}
        const refreshToken = await this.jwtService.signAsync<JwtPayload>(refreshPayload, {
            secret: this.config.get('JWT_REFRESH_SECRET', {infer: true}),
            expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN', {infer: true})
        })
        const tokenHash = createHash('sha256').update(refreshToken).digest('hex')
        await this.refreshTokensRepository.createRefreshToken({
            user_id: payload.sub, 
            token_hash: tokenHash, 
            expires_at: new Date(Date.now() + (this.config.get('JWT_REFRESH_EXPIRES_IN', {infer: true})) * 1000),
        })
        return {accessToken, refreshToken}
    }

    async me(sub: number): Promise<PublicUser> {
        return this.usersService.findById(sub)
    }

    // async refresh(token: ): Promise<void> {
        
    // }

    // async logout(): Promise<void> {

    // }
}