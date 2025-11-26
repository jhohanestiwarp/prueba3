import { IsString, IsBoolean, IsNumber, ArrayNotEmpty } from 'class-validator';

export class ProductDto {
  @IsString()
  name: string;

  @IsNumber()
  amount: number;
}

export class PreevaluadosParametersDto { 
  @IsBoolean()
  isMultiple: boolean;

  @IsString()
  document: string;

  @ArrayNotEmpty()
  products: ProductDto[];
}