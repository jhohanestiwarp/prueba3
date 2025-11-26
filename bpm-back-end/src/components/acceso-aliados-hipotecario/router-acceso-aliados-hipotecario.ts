import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { AccesoAliadosHipotecarioController } from './acceso-aliados-hipotecario.controller';
import { Response } from 'express';


@Controller('/api/v1/AccesoAliadosHipotecario')
export class RouterAccesoAliadosHipotecario {


    constructor(
        private accesoAliadosHipotecarioController: AccesoAliadosHipotecarioController
    ) {
    }
    
    @Post('/EmitirRespuestaListaInternas/')
    async emitirRespuestaListaInternas(@Res() res: Response, @Body() data: any) {
        const result = await this.accesoAliadosHipotecarioController.emitirResultadoListaInternas(data, res)
        return result;
    }

    @Post('/EmitirRespuestaListaExternas/')
    async emitirRespuestaListaExternas(@Res() res: Response, @Body() data: any) {
        const result = await this.accesoAliadosHipotecarioController.emitirResultadoListaExternas(data, res)
        return result;
    }

    @Post('/EmitirRespuestaActividadJudicial/')
    async EmitirRespuestaActividadJudicial(@Res() res: Response, @Body() data: any) {
        const result = await this.accesoAliadosHipotecarioController.emitirResultadoActividadJudicial(data, res)
        return result;
    } 

    @Post('/EmitirRespuestaConsultas/')
    async EmitirRespuestaConsultas(@Res() res: Response, @Body() data: any) {
        const result = await this.accesoAliadosHipotecarioController.emitirResultadoConsultas(data, res)
        return result;
    } 

}