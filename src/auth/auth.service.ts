import { Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from '../users/users.service.js'
import { CreateUserDto } from "../users/create-user.dto.js";
import type { PublicUser } from "../database/database.js";
import bcrypt from "bcrypt"
import { JwtService } from "@nestjs/jwt"
import { ConfigService } from "@nestjs/config"
// import { RefreshTokensRepository } from "./refresh_tokens.repository.js";

@Injectable()
export class AuthService {
    constructor(private readonly usersService: UsersService) {}

    async register(user: CreateUserDto): Promise<PublicUser> {
        return this.usersService.create(user.login, user.password)
    }

    // async login(dto: CreateUserDto): Promise<void> {
    //     const user = await this.usersService.findByLoginWithHash(dto.login)
    //     const passwordMatches = bcrypt.compare(dto.password, user.password_hash)
    //     if(!passwordMatches) throw new UnauthorizedException()
    //     const token = this.refreshTokensRepository.getTokenByUserId(user.id)
    //     this.jwtService.signAsync<JwtPayload>(token, {
    //         secret: this.config.get('JWT_REFRESH_SECRET', {infer: true})
    //     })
    // }

    // async refresh(token: ): Promise<void> {
        
    // }

    // async logout(): Promise<void> {

    // }
}