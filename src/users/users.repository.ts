import { Injectable, Inject } from "@nestjs/common";
import type { Database, NewUser, User, UserUpdate } from "../database/database.js";
import { DB } from "../database/database.js"
import type { Kysely } from 'kysely'

@Injectable()
export class UsersRepository {
    constructor(@Inject(DB) private readonly db: Kysely<Database>) {}
    async create(data: NewUser): Promise<User> {
        return await this.db
            .insertInto('users')
            .values(data)
            .returningAll()
            .executeTakeFirstOrThrow()
    }
    async findById(id: number): Promise<User | undefined> {
        return await this.db
            .selectFrom('users')
            .selectAll()
            .where('id', '=', id)
            .where('deleted_at', 'is', null)
            .executeTakeFirst()
    }
    async findByLogin(login: string): Promise<User | undefined> {
        return await this.db
            .selectFrom('users')
            .selectAll()
            .where('login', '=', login)
            .where('deleted_at', 'is', null)
            .executeTakeFirst()
    }
    async softDelete(id: number): Promise<boolean> {
        const result = await this.db
            .updateTable('users')
            .set({deleted_at: new Date()})
            .where('id', '=', id)
            .where('deleted_at', 'is', null)
            .executeTakeFirst()
        return result.numUpdatedRows > 0n
    }
    async findPage(limit: number, offset: number): Promise<User[]> {
        return this.db
            .selectFrom('users')
            .selectAll()
            .where('deleted_at', 'is', null)
            .orderBy('id')
            .limit(limit)
            .offset(offset)
            .execute()
    }
    async update(id: number, data: UserUpdate): Promise<User | undefined> {
        const result = await this.db
            .updateTable('users')
            .set(data)
            .where('id', '=', id)
            .where('deleted_at', 'is', null)
            .returningAll()
            .executeTakeFirst()
        return result
    }
}