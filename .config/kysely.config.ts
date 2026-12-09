import { PostgresDialect } from 'kysely'
import { Pool } from 'pg'
import { defineConfig } from 'kysely-ctl'
import { envSchema } from '../src/config/env.schema'
const env = envSchema.parse(process.env)

export default defineConfig({
	dialect: new PostgresDialect({
		pool: new Pool({
			database: env.DATABASE_NAME,
			host: env.DATABASE_HOST,
			password: env.DATABASE_PASSWORD,
			user: env.DATABASE_USER,
			port: env.DATABASE_PORT,
		})
	})
})
