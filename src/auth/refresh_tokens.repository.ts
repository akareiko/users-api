import type { Database, NewRefreshToken } from "../database/database.js"
import { DB } from "../database/database.js"
import { Kysely } from "kysely"
import { Injectable, Inject } from "@nestjs/common"

@Injectable()
export class RefreshTokensRepository {
    constructor(@Inject(DB) private readonly db: Kysely<Database>) {}
    async createRefreshToken(refreshToken: NewRefreshToken): Promise<void> {
        await this.db
            .insertInto('refresh_tokens')
            .values(refreshToken)
            .execute()
    }
}