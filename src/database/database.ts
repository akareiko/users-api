import type { Generated, Selectable, Updateable, Insertable } from 'kysely'

export interface Database {
    users: UsersTable
    refresh_tokens: RefreshTokensTable
}

export interface UsersTable {
    id: Generated<number>
    login: string
    password_hash: string
    created_at: Generated<Date>
    deleted_at: Date | null
}

export interface RefreshTokensTable {
    id: Generated<number>
    user_id: number
    token_hash: string
    created_at: Generated<Date>
    revoked_at: Date | null
    expires_at: Date
}

export type User = Selectable<UsersTable>
export type NewUser = Insertable<UsersTable>
export type UserUpdate = Updateable<UsersTable>
export type PublicUser = Omit<User, 'password_hash'>

export type RefreshToken = Selectable<RefreshTokensTable>
export type NewRefreshToken = Insertable<RefreshTokensTable>
export type RefreshTokenUpdate = Updateable<RefreshTokensTable>

export const DB = Symbol('DB')
