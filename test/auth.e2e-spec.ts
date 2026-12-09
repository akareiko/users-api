import { Test } from '@nestjs/testing'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module.js'
import { configureApp } from '../src/configure-app.js'
import type { TokenPair } from '../src/auth/jwt-payload.js'

describe('Auth (e2e)', () => {
  let app: INestApplication
  const login = `e2e_${Date.now()}`
  const password = 'secret123'
  let tokens: TokenPair

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleRef.createNestApplication()
    configureApp(app)
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  it('registers a new user without exposing the hash', async () => {
    const res = await request(app.getHttpServer()).post('/auth/register').send({ login, password })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ login })
    expect(res.body).not.toHaveProperty('password_hash')
  })

  it('rejects a duplicate login with 409', async () => {
    const res = await request(app.getHttpServer()).post('/auth/register').send({ login, password })
    expect(res.status).toBe(409)
  })

  it('rejects an invalid body with 400', async () => {
    const res = await request(app.getHttpServer()).post('/auth/register').send({ login: 'x', password: '1' })
    expect(res.status).toBe(400)
  })

  it('rejects a wrong password with 401', async () => {
    const res = await request(app.getHttpServer()).post('/auth/login').send({ login, password: 'wrongpass' })
    expect(res.status).toBe(401)
  })

  it('logs in and returns a token pair', async () => {
    const res = await request(app.getHttpServer()).post('/auth/login').send({ login, password })
    expect(res.status).toBe(200)
    tokens = res.body as TokenPair
    expect(typeof tokens.accessToken).toBe('string')
    expect(typeof tokens.refreshToken).toBe('string')
  })

  it('rejects /auth/me without a token', async () => {
    const res = await request(app.getHttpServer()).get('/auth/me')
    expect(res.status).toBe(401)
  })

  it('returns the current user from /auth/me', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ login })
  })

  it('rejects a refresh token used as an access token', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${tokens.refreshToken}`)
    expect(res.status).toBe(401)
  })

  it('rotates the refresh token and detects reuse', async () => {
    const old = tokens.refreshToken

    const first = await request(app.getHttpServer()).post('/auth/refresh').send({ refreshToken: old })
    expect(first.status).toBe(200)
    const fresh = first.body as TokenPair

    const reused = await request(app.getHttpServer()).post('/auth/refresh').send({ refreshToken: old })
    expect(reused.status).toBe(401)

    const afterReuse = await request(app.getHttpServer()).post('/auth/refresh').send({ refreshToken: fresh.refreshToken })
    expect(afterReuse.status).toBe(401)
  })

  it('logs out with 204 and the token stops working', async () => {
    const loginRes = await request(app.getHttpServer()).post('/auth/login').send({ login, password })
    const pair = loginRes.body as TokenPair

    const out = await request(app.getHttpServer()).post('/auth/logout').send({ refreshToken: pair.refreshToken })
    expect(out.status).toBe(204)

    const refresh = await request(app.getHttpServer()).post('/auth/refresh').send({ refreshToken: pair.refreshToken })
    expect(refresh.status).toBe(401)
  })
})