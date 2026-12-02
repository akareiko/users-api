import { Injectable, NotFoundException } from "@nestjs/common";
import type { User, UserUpdate, PublicUser } from "../database/database.js";
import { UsersRepository } from "./users.repository.js";
import bcrypt from 'bcrypt';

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
    async softDelete(id: number): Promise<void> {
        const result = await this.usersRepository.softDelete(id)
        if (!result) throw new NotFoundException('User not found')
    }
    async findPage(limit: number, offset: number): Promise<PublicUser[]> {
        const users = await this.usersRepository.findPage(limit, offset)
        return users.map((u) => this.toPublic(u))
    }
    async update(id: number, data: UserUpdate): Promise<PublicUser> {
        const result = await this.usersRepository.update(id, data)
        if (result === undefined) throw new NotFoundException('User not found')
        return this.toPublic(result)
    }
    private toPublic(user: User): PublicUser {
        const {password_hash, ...result} = user
        return result
    }
}

//message for NotFound
//