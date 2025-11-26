import { IsString, IsOptional } from 'class-validator';

export class ProspectoParametersDto {
  @IsString()
  cedula: string;

}
