import type { Kysely } from 'kysely'
import { sql } from 'kysely'

export async function up(db: Kysely<unknown>): Promise<void> {
	await db.schema
		.createTable('users')
		.addColumn('id', 'serial', (col) => col.primaryKey())
		.addColumn('login', 'varchar', (col) => col.notNull())
		.addColumn('password_hash', 'varchar', (col) => col.notNull())
		.addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`now()`))
		.addColumn('deleted_at', 'timestamptz')
		.execute()	

	await db.schema
		.createIndex('users_login_unique')
		.on('users')
		.column('login')
		.unique()
		.where(sql.ref('deleted_at'), 'is', null)
		.execute()
}

export async function down(db: Kysely<unknown>): Promise<void> {
	await db.schema
		.dropTable('users')
		.execute()
}
