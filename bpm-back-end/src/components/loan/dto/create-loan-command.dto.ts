import { Type } from 'class-transformer';
import { IsDefined, IsNumber, ValidateNested } from 'class-validator';
import { BaseEventDTO } from './base-event.dto';
 
export class CreateLoanCommandDataDTO {
  @IsDefined()
  @IsNumber()
  applicationNumber!: number;
 
  @IsDefined()
  @IsNumber()
  subCaseId!: number;
}
 
export class CreateLoanCommandDTO extends BaseEventDTO {
  @ValidateNested()
  @Type(() => CreateLoanCommandDataDTO)
  data: CreateLoanCommandDataDTO;
}