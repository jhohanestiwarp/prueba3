import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class ProductDto {
  @IsNumber()
  id: number;

  @IsString()
  productType: string;

  @IsNumber()
  obligationDays: number;

  @IsNumber()
  amount: number;

  @IsNumber()
  requestedProductId: number;

  @IsOptional()
  @IsNumber()
  requestedBrandId?: number;

  @IsOptional()
  @IsBoolean()
  instantIssuance?: boolean;

  @IsOptional()
  @IsString()
  productName?: string;

  @IsOptional()
  @IsNumber()
  requestedTerm?: number;

  @IsOptional()
  @IsNumber()
  interestRate?: number;

  @IsOptional()
  @IsNumber()
  installmentValue?: number;

  @IsOptional()
  @IsNumber()
  campaignId?: number;

  @IsOptional()
  @IsNumber()
  destinationId?: number;

  @IsOptional()
  @IsNumber()
  referralChannelId?: number;

  @IsOptional()
  @IsNumber()
  clientMotivationId?: number;
}
