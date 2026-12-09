import { Controller, Post, Body, HttpCode, Get, UseGuards, Req } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { CreateUserDto } from "../users/create-user.dto.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import type { AuthenticatedRequest, TokenPair } from "./jwt-payload.js";
import { RefreshTokenDto } from "./refresh_token.dto.js";
import type { PublicUser } from "../database/database.js";
import { ApiBearerAuth, ApiProperty, ApiTags } from "@nestjs/swagger";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Post('register')
    register(@Body() user: CreateUserDto): Promise<PublicUser> {
        return this.authService.register(user)
    }
    @Post('login')
    @HttpCode(200)
    login(@Body() dto: CreateUserDto): Promise<TokenPair> {
        return this.authService.login(dto)
    }
    @Get('me')
    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    me(@Req() req: AuthenticatedRequest): Promise<PublicUser> {
        return this.authService.me(req.user.sub)
    }
    @Post('refresh')
    @HttpCode(200)
    refresh(@Body() dto: RefreshTokenDto): Promise<TokenPair> {
        return this.authService.refresh(dto)
    }
    @Post('logout')
    @HttpCode(204)
    logout(@Body() dto: RefreshTokenDto): Promise<void> {
        return this.authService.logout(dto)
    }
}