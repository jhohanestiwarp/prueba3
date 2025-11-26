import {
    IsDateString,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString
} from 'class-validator';

export class Empleo {
    @IsString()
    @IsNotEmpty()
    propinas: string;

    @IsString()
    @IsNotEmpty()
    ingresoDeclarado: string;

    @IsString()
    @IsNotEmpty()
    propinasConfirmada: string;

    @IsString()
    @IsNotEmpty()
    ingresosConfirmados: string;

    @IsDateString()
    fechaIngresoLaboral: string;

    @IsDateString()
    @IsOptional()
    fechaIngresoLaboralAnterior?: string;

    @IsString()
    @IsNotEmpty()
    tipoEmpleo: string;

    @IsNumber()
    antiguedadLaboral: number;
}