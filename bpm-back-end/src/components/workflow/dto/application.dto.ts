import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { ProductDto } from './product.dto';

export class ApplicationDto {
  @IsString()
  applicationNumber: string;

  @IsString()
  channel: string;

  @IsOptional()
  @IsString()
  seller?: string;

  @IsString()
  capturedBy: string;

  @IsNumber()
  managementBranch: number;

  @IsNumber()
  captureBranch: number;

  @IsOptional()
  @IsString()
  referrer?: string;

  @ValidateNested({ each: true })
  @Type(() => ProductDto)
  products: ProductDto[];
}
