import { IsNotEmpty, IsString } from 'class-validator';

export class AutorizacionOtpDTO {
    
    @IsString()
    @IsNotEmpty()
    numeroIdentificacion: string;
}
