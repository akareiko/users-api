# Users API

A REST API for user accounts with JWT authentication, built as homework 1.

**Stack:** NestJS · TypeScript · PostgreSQL (Docker Compose) · Kysely (query builder + migrations) · JWT access/refresh tokens · bcrypt · Zod (env validation) · class-validator · Swagger · Vitest + supertest

## Getting started

Requirements: Node.js 22+, Docker.

```bash
# 1. Install the exact locked dependency versions
npm ci

# 2. Create your env file, then fill in the values
cp .env.example .env
#    Generate each JWT secret with:
openssl rand -hex 32

# 3. Start PostgreSQL
docker compose up -d

# 4. Create the tables
npx kysely migrate:latest

# 5. Start the API in watch mode
npm run start:dev
```

The app validates `.env` with Zod on startup and refuses to boot if a variable is missing or invalid.

| Variable | Meaning |
|---|---|
| `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USER`, `DATABASE_PASSWORD` | PostgreSQL connection (also used by Docker Compose) |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Two different secrets, at least 32 characters each |
| `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Token lifetimes in seconds (e.g. 900 and 604800) |
| `PORT` | HTTP port of the API |

## Migrations

Migrations live in `migrations/` and are run with [kysely-ctl](https://github.com/kysely-org/kysely-ctl) (config in `.config/kysely.config.ts`).

```bash
npx kysely migrate:latest        # apply all pending migrations
npx kysely migrate:down          # roll back the last migration
npx kysely migrate:list          # show which migrations have run
npx kysely migrate:make <name>   # create a new migration file
```

## API docs

Swagger UI: **http://localhost:3000/docs**

Log in with `POST /auth/login`, click **Authorize**, paste the `accessToken`, and the protected routes become callable from the browser.

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create a user |
| POST | `/auth/login` | — | Get an access + refresh token pair |
| GET | `/auth/me` | Bearer | The current user |
| POST | `/auth/refresh` | — | Exchange a refresh token for a new pair |
| POST | `/auth/logout` | — | Revoke a refresh token |
| GET | `/users?page=1&limit=10` | Bearer | List users (paginated, max 100 per page) |
| GET | `/users/search?login=...` | Bearer | Find a user by login |
| GET | `/users/:id` | Bearer | Get one user |
| PATCH | `/users/:id` | Bearer | Update login and/or password |
| DELETE | `/users/:id` | Bearer | Soft-delete a user |

## Tests

```bash
npm test            # unit tests (UsersService with a mocked repository)
npm run test:e2e    # end-to-end auth flow against the real database (Docker must be running)
```

## Design notes

- **Layers:** controller (HTTP only) → service (rules) → repository (SQL only). Other modules use `UsersService`, never the repository.
- **Passwords** are hashed with bcrypt. The hash is never returned by the API.
- **Refresh tokens** are stored only as SHA-256 hashes, so a database leak doesn't expose usable tokens.
- **Rotation:** every refresh revokes the used token and issues a new pair.
- **Reuse detection:** if an already-revoked refresh token is presented, all of that user's refresh tokens are revoked.
- **Separate secrets** for access and refresh tokens, so one can't be used as the other.
- **Soft delete:** deleted users keep their row (`deleted_at`) but disappear from every query.
- **Errors:** a global exception filter returns one `{ statusCode, message }` shape; PostgreSQL unique violations (23505) become `409 Conflict`.
- **Login errors** use the same `401` message for an unknown login and a wrong password, and logout always returns `204`, so responses don't reveal which accounts or tokens exist.
