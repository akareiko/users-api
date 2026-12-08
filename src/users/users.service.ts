import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { User, UserUpdate, PublicUser } from "../database/database.js";
import { UsersRepository } from "./users.repository.js";
import bcrypt from 'bcrypt';
import { UpdateUserDto } from "./update-user.dto.js";

@Injectable()
export class UsersService {
    constructor(private readonly usersRepository: UsersRepository) {}

    async create(login: string, password: string): Promise<PublicUser> {
        const password_hash = await bcrypt.hash(password, 10)
        const result = await this.usersRepository.create({login, password_hash})
        return this.toPublic(result)
    }
    async findById(id: number): Promise<PublicUser> {
        const result = await this.usersRepository.findById(id)
        if (result === undefined) throw new NotFoundException('User not found')
        return this.toPublic(result)
    }
    async findByLogin(login: string): Promise<PublicUser> {
        const result = await this.usersRepository.findByLogin(login)
        if (result === undefined) throw new NotFoundException('User not found')
        return this.toPublic(result)
    }
    async findByLoginWithHash(login: string): Promise<User> {
        const result = await this.usersRepository.findByLogin(login)
        if (result === undefined) throw new NotFoundException('User not found')
        return result
    }
    async softDelete(id: number): Promise<void> {
        const result = await this.usersRepository.softDelete(id)
        if (!result) throw new NotFoundException('User not found')
    }
    async findPage(page: number, limit: number): Promise<PublicUser[]> {
        const offset = (page - 1) * limit
        const users = await this.usersRepository.findPage(limit, offset)
        return users.map((u) => this.toPublic(u))
    }
    async update(id: number, data: UpdateUserDto): Promise<PublicUser> {
        const changes: UserUpdate = {}
        if(data.login !== undefined) changes.login = data.login
        if(data.password !== undefined) changes.password_hash = await bcrypt.hash(data.password, 10)
        if(Object.keys(changes).length === 0) throw new BadRequestException('Nothing to update')
        //if(data.login === undefined && data.password === undefined) throw new BadRequestException('Nothing to update')
        const result = await this.usersRepository.update(id, changes)
        if (result === undefined) throw new NotFoundException('User not found')
        return this.toPublic(result)
    }
    private toPublic(user: User): PublicUser {
        const {password_hash: _, ...result} = user
        return result
    }
}