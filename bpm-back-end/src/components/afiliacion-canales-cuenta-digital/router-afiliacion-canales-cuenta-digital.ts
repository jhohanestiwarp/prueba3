import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { Response } from 'express';
import { AfiliacionCanalesCuentaDigitalController } from "./afiliacion-canales-cuenta-digital.controller";


@Controller('/api/v1/afiliacioncanalescuentadigital')
export class RouterAfiliacionCanalesCuentaDigital {


    constructor(
        private afiliacioncanalescuentadigitalController: AfiliacionCanalesCuentaDigitalController
    ) {
    }

    @Post('/EmitirResultadoAfiliacionCanalesCuentaDigital/')
    async emitirResultadoAfiliacionCanalesCuentaDigital(@Res() res: Response, @Body() data: any) {
        const result = await this.afiliacioncanalescuentadigitalController.emitirResultadoAfiliacionCanalesCuentaDigital(data, res)
        return result;
    }

}