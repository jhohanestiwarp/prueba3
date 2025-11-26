import { IsString, IsOptional, IsNumber, IsNotEmpty, IsDefined } from 'class-validator';

export class FlowLoanEventDataDto {
  @IsNumber()
  subCaseId: number;
  
  @IsString()
  @IsNotEmpty()
  status: string;

  @IsOptional()
  message?: string | any[] | Record<string, any> | null;

  @IsString()
  @IsDefined()
  applicationNumber: string;

  @IsOptional()
  @IsString()
  loanIdT24?: string | null;
}