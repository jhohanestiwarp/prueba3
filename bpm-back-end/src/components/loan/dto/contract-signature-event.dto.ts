import { IsNumber } from 'class-validator';

export class ContractSignatureEventDataDto {
    @IsNumber()
    caseId: number;

    @IsNumber()
    subCaseId: number;
}