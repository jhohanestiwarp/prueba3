import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { PrecalificacionWfController } from "./precalificacion-wf.controller";
import { Response } from 'express';


@Controller('/api/v1/precalificacionwf')
export class routerPrecalificacionWf {


    constructor(
        private precalificacionwfController: PrecalificacionWfController
    ) {
    }

    @Post('/EmitirResultadoPrecalificacionWf/')
    async emitirResultadoPrecalificacionWf(@Res() res: Response, @Body() data: any) {
        const result = await this.precalificacionwfController.emitirResultadoPrecalificacionWf(data, res)
        return result;
    }
    
    
    @Post('/EmitirConsultaRiesgos/')
    async emitirResultadoRiesgos(@Res() res: Response, @Body() data: any) {
        const result = await this.precalificacionwfController.EmitirResultadoRiesgos(data, res)
        return result;
    }



}