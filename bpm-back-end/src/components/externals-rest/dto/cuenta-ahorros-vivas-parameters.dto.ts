import { IsString } from 'class-validator';

export class CuentaAhorrosVivasParametersDto {
  @IsString()
  customerId: string;

}
