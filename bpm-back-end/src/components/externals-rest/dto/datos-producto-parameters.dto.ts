import { IsString } from 'class-validator';

export class DatosProductoParametersDto {
  @IsString()
  caseId: string;

}
