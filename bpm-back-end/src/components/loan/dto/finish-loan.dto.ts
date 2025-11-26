import { Type } from 'class-transformer';
import { IsBoolean, IsString, ValidateNested } from 'class-validator';
import { BaseEventDTO } from './base-event.dto';

export class FinishLoanDataDTO {
    @IsString()
    caseId: string;

    @IsString()
    subCaseId: string;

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

export class FinishLoanDTO extends BaseEventDTO {
    @ValidateNested()
    @Type(() => FinishLoanDataDTO)
    data: FinishLoanDataDTO;
}
