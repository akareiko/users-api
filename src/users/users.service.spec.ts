import { BadRequestException, NotFoundException } from "@nestjs/common"
import { UsersService } from "./users.service.js"
import type { UsersRepository } from "./users.repository.js"

describe('UsersService', () => {
    // 1. create a fake repository: an object whose methods are vi.fn()
    const repo = {
        findById: vi.fn(),
        findByLogin: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        softDelete: vi.fn(),
        findPage: vi.fn(),
    }
    // 2. create the service with it: new UsersService(fakeRepo as any)  ← the one place `as` is normal in tests
    const service = new UsersService(repo as unknown as UsersRepository)

    beforeEach(() => vi.resetAllMocks())

    it('throws NotFoundException when the user does not exist', async () => {
        repo.findById.mockResolvedValue(undefined)  // arrange: make fakeRepo.findById resolve to undefined
        
        await expect(service.findById(1)).rejects.toThrow(NotFoundException)// act + assert: expect(service.findById(1)).rejects.toThrow(NotFoundException)
    })

    it('removes password hash from the result', async () => {
        const user = {id: 1, login: 'a', password_hash: 'x', created_at: new Date(), deleted_at: null }
        repo.findById.mockResolvedValue(user)
        const result = await service.findById(1)
        expect(result).not.toHaveProperty('password_hash')
    })

    it('rejects with BadRequestException and repo doesnt update', async () => {
        await expect(service.update(1, {})).rejects.toThrow(BadRequestException)
        expect(repo.update).not.toHaveBeenCalled()
    })

    it('create User test', async () => {
        const fakeResult = {id: 1, login: 'a', password_hash: 'x', created_at: new Date(), deleted_at: null }
        repo.create.mockResolvedValue(fakeResult)
        await service.create('tester', 'secret123')
        const toCheck = repo.create.mock.calls[0][0]
        expect(toCheck.password_hash).not.toBe('secret123')
    })
})