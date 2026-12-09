import { Module } from '@nestjs/common'
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { JwtModule } from '@nestjs/jwt';
import { RefreshTokensRepository } from './refresh_tokens.repository.js';
import { DatabaseModule } from '../database/database.module.js';

@Module({
    imports: [UsersModule, JwtModule.register({}), DatabaseModule],
    controllers: [AuthController],
    providers: [AuthService, RefreshTokensRepository],
    exports: [],
})
export class AuthModule {}