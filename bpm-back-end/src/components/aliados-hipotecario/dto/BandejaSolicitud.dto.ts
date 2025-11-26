import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';

export class BandejaSolicitudDto {
    
    @IsString()
    @IsNotEmpty()
    estado: string;

    @IsString()
    comentario: string;

    @IsString()
    @IsNotEmpty()
    numeroIdentificacion: string;
}
