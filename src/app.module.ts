import { Module } from '@nestjs/common';
import {ConfigModule} from '@nestjs/config'
import {validate} from './config/env.schema.js'

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true, validate})],
  controllers: [],
  providers: [],
})
export class AppModule {}
