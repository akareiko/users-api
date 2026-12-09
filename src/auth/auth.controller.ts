import { Controller, Post, Body, HttpCode, Get, UseGuards, Req } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { CreateUserDto } from "../users/create-user.dto.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import type { AuthenticatedRequest } from "./jwt-payload.js";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Post('register')
    register(@Body() user: CreateUserDto) {
        return this.authService.register(user)
    }
    @Post('login')
    @HttpCode(200)
    login(@Body() user: CreateUserDto) {
        return this.authService.login(user)
    }
    @Get('me')
    @UseGuards(JwtAuthGuard)
    me(@Req() req: AuthenticatedRequest) {
        return this.authService.me(req.user.sub)
    }
    
}