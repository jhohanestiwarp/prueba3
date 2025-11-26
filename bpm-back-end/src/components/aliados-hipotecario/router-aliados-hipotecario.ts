import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { AliadosHipotecarioController } from './aliados-hipotecario.controller';
import { Response } from 'express';


@Controller('/api/v1/AliadosHipotecario')
export class RouterAliadosHipotecario {


    constructor(
        private aliadosHipotecarioController: AliadosHipotecarioController
    ) {
    }

    @Post('/EmitirAsignacionAH/')
    async emitirAsignacionAH(@Res() res: Response, @Body() data: any) {
        const result = await this.aliadosHipotecarioController.emitirAsignacionAH(data, res);
        return result;
    }

}