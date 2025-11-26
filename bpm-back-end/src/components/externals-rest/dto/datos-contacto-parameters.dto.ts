import { IsString } from 'class-validator';

export class DatosContactoParametersDto {
  @IsString()
  documentNumber: string;

}
