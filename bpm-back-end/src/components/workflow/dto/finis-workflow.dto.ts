import { Type } from 'class-transformer';
import { IsBoolean, IsString, ValidateNested } from 'class-validator';
import { BaseEventDTO } from './base-event.dto';

export class FinishWorkflowDataDTO {
    @IsString()
    caseId: string;

    @IsString()
    status: string;

    @IsString()
    processName: string;

    @IsString()
    processType: string;

    @IsString()
    messageStatus: string;

    @IsBoolean()
    isApproved: boolean;
}

export class FinishWorkflowDTO extends BaseEventDTO {
    @ValidateNested()
    @Type(() => FinishWorkflowDataDTO)
    data: FinishWorkflowDataDTO;
}