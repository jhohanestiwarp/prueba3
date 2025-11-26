import { Type } from 'class-transformer';
import {
    IsArray,
    IsDateString,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    ValidateNested
} from 'class-validator';
import { Empleo } from './Empleo.dto';

export class Solicitante {
    @IsNumber()
    idCliente: number;

    @IsString()
    @IsNotEmpty()
    numeroIdentificacion: string;

    @IsString()
    @IsNotEmpty()
    tipoSolicitante: string;

    @IsString()
    @IsNotEmpty()
    tipoCedula: string;

    @IsString()
    @IsOptional()
    genero?: string;

    @IsString()
    @IsOptional()
    nacionalidad?: string;

    @IsString()
    @IsNotEmpty()
    estadoCivil: string;

    @IsString()
    @IsNotEmpty()
    ocupacion: string;

    @IsString()
    @IsNotEmpty()
    ingresosTotales: string;

    @IsString()
    @IsNotEmpty()
    gastosTotales: string;

    @IsString()
    @IsNotEmpty()
    calculoCuotasPRNoDesembolsados: string;

    @IsDateString()
    fechaNacimiento: string;

    @IsString()
    @IsNotEmpty()
    edad: string;

    @IsString()
    @IsNotEmpty()
    productoSolicitado: string;

    @IsString()
    @IsNotEmpty()
    canalDeVenta: string;

    @IsString()
    @IsOptional()
    referido?: string;

    @IsString()
    @IsNotEmpty()
    simulationUID: string;

    @ValidateNested({ each: true })
    @Type(() => Empleo)
    @IsArray()
    empleo: Empleo[];
}