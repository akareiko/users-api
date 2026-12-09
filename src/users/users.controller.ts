import { UseGuards, Controller, Get, Param, Body, Patch, Delete, HttpCode, Query, ParseIntPipe } from '@nestjs/common'
import { UsersService } from './users.service.js'
import { UpdateUserDto } from './update-user.dto.js'
import type { PublicUser } from '../database/database.js'
import { PaginationQueryDto } from './pagination-query.dto.js'
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'

@ApiTags('auth')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}
    @Get()
    list(@Query() query: PaginationQueryDto): Promise<PublicUser[]> {
        return this.usersService.findPage(query.page, query.limit)
    }
    @Get('search')
    search(@Query('login') login: string): Promise<PublicUser> {
        return this.usersService.findByLogin(login)
    }
    @Get(':id')
    one(@Param('id', ParseIntPipe) id: number): Promise<PublicUser> {
        return this.usersService.findById(id)
    }
    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateUserDto): Promise<PublicUser> {
        return this.usersService.update(id, data)
    }
    @Delete(':id')
    @HttpCode(204)
    delete(@Param('id', ParseIntPipe) id: number): Promise<void> {
        return this.usersService.softDelete(id)
    }
}