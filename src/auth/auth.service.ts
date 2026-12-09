import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from '../users/users.service.js'
import { CreateUserDto } from "../users/create-user.dto.js";
import type { PublicUser } from "../database/database.js";
import bcrypt from "bcrypt"
import { JwtService } from "@nestjs/jwt"
import { ConfigService } from "@nestjs/config"
import { RefreshTokensRepository } from "./refresh_tokens.repository.js";
import type { JwtPayload, TokenPair } from "./jwt-payload.js";
import { createHash, randomUUID } from "crypto";
import { Env } from "../config/env.schema.js";
import { RefreshTokenDto } from "./refresh_token.dto.js";

@Injectable()
export class AuthService {
    constructor(private readonly usersService: UsersService, private readonly jwtService: JwtService, private readonly refreshTokensRepository: RefreshTokensRepository, private readonly config: ConfigService<Env, true>) {}

    async register(user: CreateUserDto): Promise<PublicUser> {
        return this.usersService.create(user.login, user.password)
    }

    async login(dto: CreateUserDto): Promise<TokenPair> {
        const user = await this.usersService.findByLoginWithHash(dto.login)
        if(user === undefined) throw new UnauthorizedException('Invalid login or password')
        const passwordMatches = await bcrypt.compare(dto.password, user.password_hash)
        if(!passwordMatches) throw new UnauthorizedException('Invalid login or password')
        const payload = {sub: user.id}
        const result = await this.issueTokens(payload)
        return result
    }

    async me(sub: number): Promise<PublicUser> {
        return this.usersService.findById(sub)
    }

    async refresh(dto: RefreshTokenDto): Promise<TokenPair> {
        try {
            await this.jwtService.verifyAsync<JwtPayload>(dto.refreshToken, {
                secret: this.config.get('JWT_REFRESH_SECRET', {infer: true})
            })
        } catch {
            throw new UnauthorizedException()
        }
        const tokenHash = createHash('sha256').update(dto.refreshToken).digest('hex')
        const result = await this.refreshTokensRepository.findByHash(tokenHash)
        if(result === undefined) throw new UnauthorizedException()
        if(result.revoked_at !== null) {
            await this.refreshTokensRepository.revokeAll(result.user_id)
            throw new UnauthorizedException()
        } 
        const payload = {sub: result.user_id}
        await this.refreshTokensRepository.revoke(result.id)
        return this.issueTokens(payload)
    }

    private async issueTokens(payload: JwtPayload): Promise<TokenPair> {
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

    async logout(dto: RefreshTokenDto): Promise<void> {
        const tokenHash = createHash('sha256').update(dto.refreshToken).digest('hex')
        const result = await this.refreshTokensRepository.findByHash(tokenHash)
        if(result === undefined) return
        await this.refreshTokensRepository.revoke(result.id)
    }
}