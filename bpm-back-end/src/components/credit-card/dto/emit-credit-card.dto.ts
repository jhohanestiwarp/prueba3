import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsString, ValidateNested } from 'class-validator';
import { BaseEventDTO } from './base-event.dto';

export class EmitCreditCardDataDTO {
  @IsBoolean()
  succeded: boolean;

  @IsString()
  message: string;

  @IsNumber()
  caseId: number;

  @IsNumber()
  subCaseId: number;

  @IsString()
  processName: string;

  @IsString()
  processType: string;
}

export class EmitCreditCardDTO extends BaseEventDTO {
  @ValidateNested()
  @Type(() => EmitCreditCardDataDTO)
  data: EmitCreditCardDataDTO;
}