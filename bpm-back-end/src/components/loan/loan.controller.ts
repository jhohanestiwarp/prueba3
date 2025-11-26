import { Injectable, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { Logger } from 'src/modules/common/logger/services/logger.service';
import { LoanService } from './loan.service';
import { events } from './loan.events';
import { EmitLoanDTO } from './dto/emit-loan.dto';
import { FinishLoanDTO } from './dto/finish-loan.dto';
import { CreateLoanCommandDTO } from './dto/create-loan-command.dto';

const SUCCESS_MESSAGES = {
  PROCESSED: 'Proceso ejecutado satisfactoriamente',
  MESSAGE_RECEIVED: 'Mensaje recibido exitosamente',
} as const;

const ERROR_MESSAGES = {
  STANDARD: 'Ha ocurrido un error',
  VALIDATION: 'Error de validación',
} as const;

@Injectable()
export class LoanController {
  constructor(
    private readonly logger: Logger,
    private readonly loanService: LoanService,
  ) {
    this.logger.setDetails({
      controllerName: 'LoanController',
      description:
        'Controlador para manejar operaciones relacionadas con préstamos',
    });
  }

  public async emitStartLoan(data: EmitLoanDTO, res: Response) {
    try {
      this.logger.log('Procesando solicitud para emitir inicio de préstamo');
      const result = await this.loanService.emitMessage(
        data,
        events.toEmit.emitirInicioPrestamo,
      );
      this.logger.log(SUCCESS_MESSAGES.PROCESSED);
      return res.status(HttpStatus.OK).json(result).send();
    } catch (error) {
      this.logger.printError({
        source: 'File: loan.controller.ts, Method: emitStartLoan',
        message: error.message,
      });
      throw error;
    }
  }

  public async finishLoan(data: FinishLoanDTO, res: Response) {
    try {
      this.logger.log('Procesando solicitud para finalizar préstamo');
      const result = await this.loanService.emitMessage(
        data,
        events.toEmit.finalizarPrestamo,
      );
      this.logger.log(SUCCESS_MESSAGES.PROCESSED);
      return res.status(HttpStatus.OK).json(result).send();
    } catch (error) {
      this.logger.printError({
        source: 'File: loan.controller.ts, Method: finishLoan',
        message: error.message,
      });
      throw error;
    }
  }

  public async emitCreateLoan(data: CreateLoanCommandDTO, res: Response) {
    try {
      this.logger.log('Procesando solicitud para crear préstamo');
      const result = await this.loanService.createLoan(data);
      this.logger.log(SUCCESS_MESSAGES.PROCESSED);
      return res.status(HttpStatus.OK).json(result).send();
    } catch (error) {
      this.logger.printError({
        source: 'File: loan.controller.ts, Method: emitCreateLoan',
        message: error.message,
      });
      throw error;
    }
  }
}
