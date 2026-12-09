import type { Database, NewRefreshToken, RefreshToken } from "../database/database.js"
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
    async findByHash(tokenHash: string): Promise<RefreshToken | undefined> {
        return this.db 
            .selectFrom('refresh_tokens')
            .selectAll()
            .where('token_hash', '=', tokenHash)
            .executeTakeFirst()
    }
    async revokeAll(userId: number): Promise<void> {
        await this.db
            .updateTable('refresh_tokens')
            .set({revoked_at: new Date()})
            .where('user_id', '=', userId)
            .where('revoked_at', 'is', null)
            .execute()
    }
    async revoke(id: number): Promise<void> {
        await this.db
            .updateTable('refresh_tokens')
            .set({revoked_at: new Date()})
            .where('id', '=', id)
            .where('revoked_at', 'is', null)
            .execute()
    }
}