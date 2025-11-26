import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { Response } from 'express';
import { CuentaDigitalController } from "./cuenta-digital.controller";


@Controller('/api/v1/cuentadigital')
export class RouterCuentaDigital {


    constructor(
        private cuentadigitalController: CuentaDigitalController
    ) {
    }
    
    @Post('/EmitirNotificacion/')
    async emitirNotificacion(@Res() res: Response, @Body() data: any) {
        const result = await this.cuentadigitalController.emitirNotificacion(data, res)
        return result;
    }


}