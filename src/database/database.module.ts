import { Pool } from 'pg'
import { Module } from "@nestjs/common";
import { Database, DB } from "./database.js";
import { ConfigService } from "@nestjs/config";
import { Env } from "../config/env.schema.js";
import { Kysely, PostgresDialect } from "kysely";

@Module({
    imports: [],
    providers: [
        {
            provide: DB,
            inject: [ConfigService],
            useFactory: (config: ConfigService<Env, true>) =>
                new Kysely<Database>({
                    dialect: new PostgresDialect({
                        pool: new Pool({
                            host: config.get('DATABASE_HOST', {infer: true}),
                            port: config.get('DATABASE_PORT', {infer: true}),
                            user: config.get('DATABASE_USER', {infer: true}),
                            password: config.get('DATABASE_PASSWORD', {infer: true}),
                            database: config.get('DATABASE_NAME', {infer: true}),
                        })
                    })
                })

        }
    ],
    controllers: [],
    exports: [DB],
})
export class DatabaseModule {}