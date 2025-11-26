import { Body, Controller, Post, Res } from '@nestjs/common';
import { LoanController } from './loan.controller';
import { Response } from 'express';
import { EmitLoanDTO } from './dto/emit-loan.dto';
import { FinishLoanDTO } from './dto/finish-loan.dto';
import { CreateLoanCommandDTO } from './dto/create-loan-command.dto';

@Controller('/api/v1/loan')
export class RouterLoan {
    constructor(
        private readonly loanController: LoanController
    ) {}

    @Post('/EmitirInicioPrestamo/')
    async emitStartLoan(@Res() res: Response, @Body() data: EmitLoanDTO) {
        const result = await this.loanController.emitStartLoan(data, res);
        return result;
    }

    @Post('/FinalizarPrestamo/')
    async finishLoan(@Res() res: Response, @Body() data: FinishLoanDTO) {
        const result = await this.loanController.finishLoan(data, res);
        return result;
    }


    @Post('/EmitirCreacionPrestamo/')
    async emitCreateLoan(@Res() res: Response, @Body() data: CreateLoanCommandDTO) {
        const result = await this.loanController.emitCreateLoan(data, res);
        return result;
    }
}
