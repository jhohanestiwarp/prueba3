import { Type } from 'class-transformer';
import {
    IsArray,
    IsNotEmpty,
    IsNumber,
    IsString,
    ValidateNested
} from 'class-validator';
import { Solicitante } from './Solicitante.dto';

export class AliadosHipotecarioPrecalificar {
    @IsString()
    @IsNotEmpty()
    montoR: string;

    @IsString()
    @IsNotEmpty()
    montoSolicitado: string;

    @IsString()
    @IsNotEmpty()
    destinoDelCredito: string;

    @IsString()
    @IsNotEmpty()
    cancelaraPrestamo: string;

    @IsString()
    @IsNotEmpty()
    plazoSolicitado: string;

    @IsString()
    @IsNotEmpty()
    propositoDelCredito: string;

    @IsNumber()
    valorTasacion: number;

    @IsString()
    @IsNotEmpty()
    tipoProducto: string;

    @IsString()
    @IsNotEmpty()
    valueProducto: string;

    @IsString()
    @IsNotEmpty()
    type: string;

    @ValidateNested({ each: true })
    @Type(() => Solicitante)
    @IsArray()
    solicitante: Solicitante[];
}