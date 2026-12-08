import { Controller, Post, Body } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { CreateUserDto } from "../users/create-user.dto.js";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Post('register')
    register(@Body() user: CreateUserDto) {
        return this.authService.register(user)
    }
}