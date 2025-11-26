import { IsString, IsOptional, IsNumber, IsArray, ValidateNested } from 'class-validator';

export class EmbozadoBodyDto {

  @IsNumber()
  caseId: number;

  @IsString()
  cedula: string;

  @IsArray()
  @IsOptional() 
  @ValidateNested({ each: true }) 
  tcAdicionales?: { cedula: string, nombre: string }[];

}
