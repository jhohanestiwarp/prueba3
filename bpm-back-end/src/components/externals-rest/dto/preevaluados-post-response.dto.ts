import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PreevaluadosParametersDto } from './preevaluados-parameters.dto';

export class PreevaluadoPostResponseDto {
    @ApiProperty({
        example: 'success',
        enum: ['success', 'not_found', 'external_post_failed'],
        description: 'Status of the POST operation when querying the Risk endpoint'
    })
    @IsString()
    status: 'success' | 'not_found' | 'external_post_failed';

    @ApiProperty({
        example: 'Offer found successfully',
        description: 'Descriptive message about the result of the query to the Risk endpoint'
    })
    @IsString()
    message: string;

    @ApiProperty({
        description: 'Parameters sent to the Risk endpoint for the offer query and data obtained when the query is successful. Indicates if the product has an available offer.',
        type: () => PreevaluadosParametersDto,
        required: false,
        example: {
            isMultiple: true,
            document: '12345678',
            products: [
                {
                    name: 'Product A',
                    amount: 1000
                }
            ]
        }
    })
    @IsOptional()
    @ValidateNested()
    @Type(() => PreevaluadosParametersDto)
    data?: PreevaluadosParametersDto;

    @ApiProperty({
        description: 'Error details returned by the Risk endpoint when the query fails',
        required: false
    })
    @IsOptional()
    error?: any;

    constructor(data: Partial<PreevaluadoPostResponseDto>) {
        Object.assign(this, data);
    }
}