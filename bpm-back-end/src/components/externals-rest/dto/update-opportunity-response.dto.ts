import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateOpportunityResponseDto {
    @ApiProperty({
        example: 'skipped',
        enum: ['skipped', 'updated', 'external_update_failed'],
        description: 'Action or status of the operation'
    })
    @IsString()
    action: 'skipped' | 'updated' | 'external_update_failed';

    @ApiProperty({
        example: 'Operation completed successfully',
        description: 'Human-readable message about the operation'
    })
    @IsString()
    message: string;

    @ApiProperty({
        example: 'CRM-12345',
        description: 'The CRM opportunity ID',
        required: false
    })
    @IsOptional()
    crmOpportunityId?: number | null;

    @ApiProperty({
        description: 'Response from external CRM system when update is successful',
        required: false
    })
    @IsOptional()
    externalResponse?: any;

    @ApiProperty({
        description: 'Error details from external system when update fails',
        required: false
    })
    @IsOptional()
    externalError?: any;

    constructor(data: Partial<UpdateOpportunityResponseDto>) {
        Object.assign(this, data);
    }
}