import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, Ctx } from '@nestjs/microservices';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";

import { events } from './loan.events';
import { LoanService } from "./loan.service";
import { ContractSignatureEventDataDto } from './dto/contract-signature-event.dto';
import { PayloadValidationPipe } from 'src/modules/common/pipes/validate-payload.pipe';
import { FlowLoanEventDataDto } from './dto/flow-loan-event.dto';

@Controller()
export class LoanMessageController {

    constructor(
        private readonly logger: Logger,
        private readonly loanService: LoanService,
    ) {
        this.logger.setDetails({
            controllerName: "LoanMessage",
            description: "Loan Message Controller",
        });
    }

    @MessagePattern(events.toRecive.contractSignature)
    async handleContractSignatureResponse(
        @Payload(new PayloadValidationPipe(ContractSignatureEventDataDto, {
            responseErrorsTo: `GET_${events.toRecive.contractSignature}_RESPONSE`
        }))
        payload: EventManagerMessage<ContractSignatureEventDataDto>
    ) {
        this.logger.log((model) => model.Event(events.toRecive.contractSignature).Message("message received!"));
        await this.loanService.processContractSignature(payload.data, payload.token);
        this.logger.log((model) => model.Event(events.toRecive.contractSignature).Message("message processed!"));
    }

    @MessagePattern(events.toRecive.respuestaCreacionPrestamo)
    async handleRespuestaCreacionPrestamo(
        @Payload(new PayloadValidationPipe(FlowLoanEventDataDto, {
            responseErrorsTo: `GET_${events.toRecive.respuestaCreacionPrestamo}_RESPONSE`
        }))
        payload: EventManagerMessage<FlowLoanEventDataDto>
    ) {
        this.logger.log(m => m.Event(events.toRecive.respuestaCreacionPrestamo).Message("message received!"));

        await this.loanService.handleFlowLoanResponse(
            "GE_RespuestaCreacionPrestamo",
            payload.data,
            payload.token
        );

        this.logger.log(m => m.Event(events.toRecive.respuestaCreacionPrestamo).Message("message processed!"));
    }

    @MessagePattern(events.toRecive.respuestaDesembolsoPrestamo)
    async handleRespuestaDesembolsoPrestamo(
        @Payload(new PayloadValidationPipe(FlowLoanEventDataDto, {
            responseErrorsTo: `GET_${events.toRecive.respuestaDesembolsoPrestamo}_RESPONSE`
        }))
        payload: EventManagerMessage<FlowLoanEventDataDto>
    ) {
        this.logger.log(m => m.Event(events.toRecive.respuestaDesembolsoPrestamo).Message("message received!"));

        await this.loanService.handleFlowLoanResponse(
            "GE_RespuestaDesembolso",
            payload.data,
            payload.token
        );

        this.logger.log(m => m.Event(events.toRecive.respuestaDesembolsoPrestamo).Message("message processed!"));
    }

    @MessagePattern(events.toRecive.respuestaCargosAplicados)
    async handleRespuestaCargosAplicados(
        @Payload(new PayloadValidationPipe(FlowLoanEventDataDto, {
            responseErrorsTo: `GET_${events.toRecive.respuestaCargosAplicados}_RESPONSE`
        }))
        payload: EventManagerMessage<FlowLoanEventDataDto>
    ) {
        this.logger.log(m => m.Event(events.toRecive.respuestaCargosAplicados).Message("message received!"));

        await this.loanService.handleFlowLoanResponse(
            "GE_RespuestaCargosAplicados",
            payload.data,
            payload.token
        );

        this.logger.log(m => m.Event(events.toRecive.respuestaCargosAplicados).Message("message processed!"));
    }

}