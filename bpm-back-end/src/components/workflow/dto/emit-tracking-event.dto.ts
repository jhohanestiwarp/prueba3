import { Type } from 'class-transformer';
import { IsNumber, IsString, ValidateNested } from 'class-validator';
import { BaseEventDTO } from './base-event.dto';

export class EmitTrackingDataDTO {
  @IsNumber()
  caseId: number;

  @IsNumber()
  subCaseId: number;

  @IsString()
  activity: string;

  @IsString()
  message: string;

  @IsString()
  processName: string;

  @IsString()
  processType: string;
}

export class EmitTrackingEventDTO extends BaseEventDTO {
  @ValidateNested()
  @Type(() => EmitTrackingEventDTO)
  data: EmitTrackingDataDTO;
}