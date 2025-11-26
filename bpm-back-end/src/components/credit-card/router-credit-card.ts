import { Body, Controller, Post, Res } from '@nestjs/common';
import { CreditCardController } from './credit-card.controller';
import { Response } from 'express';
import { EmitCreditCardDTO } from './dto/emit-credit-card.dto';
import { FinishCreditCardDTO } from './dto/finish-credit-card.dto';

@Controller('/api/v1/credit-card')
export class RouterCreditCard {
    constructor(
        private readonly creditCardController: CreditCardController
    ) {}

    @Post('/EmitirInicioTarjetaCredito/')
    async emitStartCreditCard(@Res() res: Response, @Body() data: EmitCreditCardDTO) {
        const result = await this.creditCardController.emitStartCreditCard(data, res);
        return result;
    }

    @Post('/FinalizarTarjetaCredito/')
    async finishCreditCard(@Res() res: Response, @Body() data: FinishCreditCardDTO) {
        const result = await this.creditCardController.finishCreditCard(data, res);
        return result;
    }
}
