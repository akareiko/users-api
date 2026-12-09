import { Module } from '@nestjs/common';
import {ConfigModule} from '@nestjs/config'
import {validate} from './config/env.schema.js'
import { DatabaseModule } from './database/database.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true, validate}), DatabaseModule, UsersModule, AuthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
