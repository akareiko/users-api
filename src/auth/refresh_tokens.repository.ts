// import type { RefreshToken, Database } from "../database/database.js"
// import { DB } from "../database/database.js"
// import { Kysely } from "kysely"
// import { Injectable } from "@nestjs/common"

// @Injectable()
// export class RefreshTokensRepository {
//     constructor(private readonly db: Kysely<Database>) {}
//     async getTokenByUserId(userId: number): Promise<RefreshToken | undefined> {
//         return this.db
//             .selectFrom('refresh_tokens')
//             .selectAll()
//             .where('user_id', '=', userId)
//             .where('revoked_at', 'is', null)
//             .executeTakeFirst()
//     }
//     getTokenByHash(tokenHash: string)
// }