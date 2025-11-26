import { Type } from 'class-transformer';
import { IsBoolean, IsString, ValidateNested } from 'class-validator';
import { BaseEventDTO } from './base-event.dto';

export class FinishCreditCardDataDTO {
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

export class FinishCreditCardDTO extends BaseEventDTO {
  @ValidateNested()
  @Type(() => FinishCreditCardDataDTO)
  data: FinishCreditCardDataDTO;
}
