import { Injectable, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { Logger } from 'src/modules/common/logger/services/logger.service';

import { CreditCardService } from './credit-card.service';
import { events } from './credit-card.events';
import { EmitCreditCardDTO } from './dto/emit-credit-card.dto';
import { FinishCreditCardDTO } from './dto/finish-credit-card.dto';


// Constants
const SUCCESS_MESSAGES = {
    PROCESSED: "Proceso ejecutado satisfactoriamente",
    MESSAGE_RECEIVED: "Mensaje recibido exitosamente",
} as const;

const ERROR_MESSAGES = {
    STANDARD: "Ha ocurrido un error",
    VALIDATION: "Error de validación"
} as const;

@Injectable()
export class CreditCardController {
    constructor(
        private readonly logger: Logger,
        private readonly creditCardService: CreditCardService,
    ) {
        this.logger.setDetails({
            controllerName: "CreditCardController",
            description: "Controlador para manejar operaciones relacionadas con tarjetas de crédito",
        });
    }

    public async emitStartCreditCard(data: EmitCreditCardDTO, res: Response) {
        try {
            this.logger.log("Procesando solicitud para emitir inicio de tarjeta de crédito");
            const result = await this.creditCardService.emitMessage(data, events.toEmit.emitirInicioTarjetaCredito);
            this.logger.log(SUCCESS_MESSAGES.PROCESSED);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            this.logger.printError({
                source: "File: credit-card.controller.ts, Method: emitStartCreditCard",
                message: error.message
            });
            // For unhandled errors, let the global filter handle it
            throw error;
        }
    }

    public async finishCreditCard(data: FinishCreditCardDTO, res: Response) {
        try {
            this.logger.log("Procesando solicitud para finalizar tarjeta de crédito");
            const result = await this.creditCardService.emitMessage(data, events.toEmit.finalizarTarjetaCredito);
            this.logger.log(SUCCESS_MESSAGES.PROCESSED);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            this.logger.printError({
                source: "File: credit-card.controller.ts, Method: finishCreditCard",
                message: error.message
            });
            throw error;
        }
    }
}
