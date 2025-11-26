import { Body, Controller, Post, Res } from "@nestjs/common";
import { DebidaDiligenciaMenoresController } from "./debida-diligencia-menor.controller";
import { Response } from 'express';

@Controller('/api/v1')
export class RouterDDM {


  constructor(
    private debidaDiligenciaMenoresController: DebidaDiligenciaMenoresController
  ) {
  }

  @Post('/DebidaDiligencia/EmitirResultadoDebidaDiligenciaMenores/')
  async emitirResultadoDDClienteMenores(@Res() res: Response, @Body() data: any) {
    const result = await this.debidaDiligenciaMenoresController.emitirResultadoDDClienteMenores(data, res)
    return result;
  }

  @Post('/DebidaDiligencia/EmitirCapuraKycMenores/')
  async capturaKYC(@Res() res: Response, @Body() data: any) {
    const result = await this.debidaDiligenciaMenoresController.emitirNotificacionCapturaKycMenores(data, res)
    return result;
  }

  @Post('/DebidaDiligencia/EmitirCapuraDocsMenores/')
  async capturaDocs(@Res() res: Response, @Body() data: any) {
    const result = await this.debidaDiligenciaMenoresController.emitirNotificacionCapturaDocsMenores(data, res)
    return result;
  }

}