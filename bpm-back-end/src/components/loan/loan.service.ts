import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import { Logger } from 'src/modules/common/logger/services/logger.service';
import { RabbitService } from 'src/modules/common/rabbit/services/rabbit/rabbit.service';
import { BonitaService } from 'src/modules/common/bonita/service/bonita.service';

import { BaseEventDTO } from './dto/base-event.dto';
import { ContractSignatureEventDataDto } from './dto/contract-signature-event.dto';
import { FlowLoanEventDataDto } from './dto/flow-loan-event.dto';
import { CreateLoanCommandDTO } from './dto/create-loan-command.dto';
import { events } from './loan.events';

@Injectable()
export class LoanService {
  constructor(
    private readonly logger: Logger,
    private readonly rabbit: RabbitService,
    private readonly bonitaService: BonitaService,
  ) {
    this.logger.setDetails({
      serviceName: 'LoanService',
      description:
        'Servicio para manejar operaciones relacionadas con préstamos',
    });
  }

  async emitMessage(data: BaseEventDTO, eventName: string) {
    try {
      await this.rabbit.appEventManager.emitEncrypt(
        EventManagerMessage.Instance({ ...data })
          .Action(eventName)
          .Send(data.data),
      );
    } catch (error) {
      this.logger.printError({
        source: 'File: loan.service.ts, Method: emitMessage',
        message: error.message,
      });
      throw error;
    }
  }

  async createLoan(dto: CreateLoanCommandDTO) {
    try {
      this.logger.log(
        `Emitiendo ${events.toEmit.emitirCreacionPrestamo} applicationNumber=${dto?.data?.applicationNumber} subCaseId=${dto?.data?.subCaseId}`,
      );
      return await this.emitMessage(dto, events.toEmit.emitirCreacionPrestamo);
    } catch (error: any) {
      this.logger.printError({
        source: 'File: loan.service.ts, Method: createLoan',
        message: error.message,
      });
      throw error;
    }
  }

  async processContractSignature(
    data: ContractSignatureEventDataDto,
    token: string,
  ) {
    try {
      const loginBonita = await this.bonitaService.loginBonita(token);

      const headers = {
        messageName: 'GE_RespuestaFirma',
        idProcessInstance: data.subCaseId,
        targetProcess: 'PrestamoConsumo',
      }

      const messageData = {
        EstadoFirma: {
          value: true,
          type: 'java.lang.Boolean',
        },
      };

      await this.bonitaService.sendMessage(loginBonita, headers, messageData);
    } catch (error) {
      this.logger.printError({
        source: 'File: loan.service.ts, Method: processContractSignature',
        message: error.message,
      });
      throw error;
    }
  }

  async handleFlowLoanResponse(
    eventType: string,
    data: FlowLoanEventDataDto,
    token: string
  ) {
    try {
      const loginBonita = await this.bonitaService.loginBonita(token);

      const headers = {
        messageName: eventType,
        idProcessInstance: data.subCaseId,
        targetProcess: 'PrestamoConsumo',
      };

      const messageData = {
        Status: {
          value: data.status,
          type: "java.lang.String",
        },
        ApplicationNumber: {
          value: data.applicationNumber,
          type: "java.lang.String",
        },
        LoanIdT24: {
          value: data.loanIdT24 ?? "",
          type: "java.lang.String",
        },
        Message: {
          value: data.message
            ? JSON.stringify(data.message).substring(0, 255)
            : null,
          type: "java.lang.String",
        },

      };

      await this.bonitaService.sendMessage(loginBonita, headers, messageData);
    } catch (error) {
      this.logger.printError({
        source: "File: loan.service.ts, Method: handleFlowLoanResponse",
        message: error.message,
      });
      throw error;
    }
  }


}
