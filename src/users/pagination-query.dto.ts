import { IsInt, Min, Max} from 'class-validator'
import { Type } from 'class-transformer'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class PaginationQueryDto {
    @ApiPropertyOptional({default: 1})
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1
    @ApiPropertyOptional({default: 10})
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10
}