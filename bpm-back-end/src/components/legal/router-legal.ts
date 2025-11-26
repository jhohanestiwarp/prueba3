import { Body, Controller, Post, Res } from "@nestjs/common";
import { LegalService } from "./legal.service";
import { Response } from 'express';

@Controller('/api/v1')
export class RouterLegal {

  constructor(
    private legalService: LegalService
  ) {
  }

  @Post('/DebidaDiligencia/validacionlegal/')
  async validacionLegal(@Res() res: Response, @Body() data: any) {
    const result = await this.legalService.emitirNotificacionValidacionLegal(data, res)
    return result;
  }

}
