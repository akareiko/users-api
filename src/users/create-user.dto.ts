import { ApiProperty } from '@nestjs/swagger'
import { IsString, MinLength, MaxLength } from 'class-validator'

export class CreateUserDto {
    @ApiProperty({ example: 'tester' })
    @IsString()
    @MinLength(3)
    @MaxLength(32)
    login: string
    @ApiProperty({ example: 'secret123' })
    @IsString()
    @MinLength(8)
    password: string
}
