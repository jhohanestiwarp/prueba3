import { IsBoolean, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString, IsDateString } from 'class-validator';

export class AliadosHipotecarioSimple {
    @IsBoolean()
    asignarSolicitudCliente: boolean;

    @IsString()
    @IsOptional()
    comentario?: string;

    @IsEmail()
    @IsNotEmpty()
    correoElectronico: string;

    @IsBoolean()
    entregaLista: boolean;

    @IsDateString()
    @IsOptional()
    fechaEstimadaEntrega?: string;

    @IsDateString()
    fechaNacimiento: string;

    @IsNumber()
    idCliente: number;

    @IsString()
    @IsNotEmpty()
    intencionPrestamo: string;

    @IsNumber()
    montoPrestamo: number;

    @IsString()
    @IsNotEmpty()
    numeroContacto: string;

    @IsString()
    @IsNotEmpty()
    numeroIdentificacion: string;

    @IsString()
    precioVentaInmueble: string;

    @IsBoolean()
    solicitarAutorizacion: boolean;

    @IsString()
    @IsNotEmpty()
    tipoCedula: string;

    @IsString()
    @IsNotEmpty()
    tipoContacto: string;

    @IsString()
    @IsNotEmpty()
    type: string;
}
