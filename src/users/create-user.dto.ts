import { IsString, MinLength, MaxLength } from 'class-validator'

export class CreateUserDto {
    @IsString()
    @MinLength(3)
    @MaxLength(32)
    login: string
    @IsString()
    @MinLength(8)
    password: string
}
