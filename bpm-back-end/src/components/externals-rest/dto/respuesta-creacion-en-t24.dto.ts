import { IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RespuestaCreacionEnT24 {
    @ApiProperty({
        description: 'Indica si la busqueda del cliente fue exitosa',
        example: true,
    })
    @IsBoolean()
    success: boolean;

    @ApiPropertyOptional({
        description: 'Indica si el cliente es un cliente T24',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    isT24Client?: boolean;

    @ApiPropertyOptional({
        description: 'Indica si el cliente ya existe en la base de datos de solicitudes',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    existSolicitudDB?: boolean;

    constructor(data: Partial<RespuestaCreacionEnT24>) {
        Object.assign(this, data);
    }
}