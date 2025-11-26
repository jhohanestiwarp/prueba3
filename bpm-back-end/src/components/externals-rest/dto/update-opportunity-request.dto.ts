import { IsNumber, IsOptional } from 'class-validator';


export class UpdateOpportunityRequestDto {
    @IsNumber()
    @IsOptional()
    crmOpportunityId?: number | null;
  
}