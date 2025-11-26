import { Controller, HttpStatus } from "@nestjs/common";
import { Payload, MessagePattern } from "@nestjs/microservices";
import { RabbitService } from "../../modules/common/rabbit/services/rabbit/rabbit.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { IniciarDDMDto } from "./dto/iniciar-debida-diligencia-menores.dto"
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import { DebidaDiligenciaMenoresService } from "./debida-diligencia-menores.service";
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { Response } from 'express';
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { events } from "./ddm.event";


@Controller()
export class DebidaDiligenciaMenoresController {

  constructor(
    private readonly rabbit: RabbitService,
    private readonly logger: Logger,
    private readonly DebidaDiligenciaMenoresService: DebidaDiligenciaMenoresService,
    private readonly bonitaMessageService: BonitaMessageService,
  ) {
    this.logger.setDetails({
      controllerName: "Debida Diligencia Menores",
      description: "event test controller",
    });
  }
  @MessagePattern("SISTEMA_BPM_INICIAR_DD_CLIENTE_MENOR")
  async getIniciarDebidaDiligenciaMenor(@Payload() payload:
    EventManagerMessage,
  ) { 
    this.logger.log((model) =>
    model.Event("SISTEMA_BPM_INICIAR_DD_CLIENTE_MENOR").Message(JSON.stringify(payload))
  );
    await this.startProcessDDM(payload);
  }

  @MessagePattern("SISTEMA_BPM_DD_CAPTURA_KYC_MENOR")
  async capturaKYC(@Payload() payload:
    EventManagerMessage,
    ){
    this.logger.log((model) =>
    model.Event("SISTEMA_BPM_DD_CAPTURA_KYC_MENOR").Message(JSON.stringify(payload))
    );
    this.execTaskInfoKycs(payload);
  }

  @MessagePattern("SISTEMA_BPM_DD_CAPTURA_DOCUMENTOS_MENOR")
  async DocsMenores(@Payload() payload:
    EventManagerMessage,
  ) {
    this.logger.log((model) =>
    model.Event("SISTEMA_BPM_DD_CAPTURA_DOCUMENTOS_MENOR").Message(JSON.stringify(payload))
    );
    this.execTaskCostumerDocsMenores(payload);
  }

  public async startProcessDDM(payload: any) {
   //this.logger.logReceive({eventName:"SISTEMA_BPM_INICIAR_DD_CLIENTE_MENOR", payload:JSON.stringify(payload)});
    let persona: IniciarDDMDto;
    const resultadoInicioDD: MessageResult = { succeded: false, message: "", data: {} };

    try {
      if (payload.tokenIsValid) {
        persona = payload.data;
        const result = await this.DebidaDiligenciaMenoresService.startProcessDDM(persona, payload);

        if (result.isNew === false) {
          resultadoInicioDD.succeded = false;
          resultadoInicioDD.message = "Cliente posee proceso en curso.";
          resultadoInicioDD.data = result;
        } else {
          resultadoInicioDD.succeded = true;
          resultadoInicioDD.message = "Proceso iniciado Satisfactoriamente.";
          resultadoInicioDD.data = result;
        }
      } else {
        this.logger.warn("Error al validar el token en Mensaje SISTEMA_BPM_INICIAR_DD_CLIENTE_MENOR");
        resultadoInicioDD.succeded = false;
        resultadoInicioDD.message = "Ha ocurrido un error";
        resultadoInicioDD.data = "Error al validar el token en Mensaje SISTEMA_BPM_INICIAR_DD_CLIENTE_MENOR";
      }
    } catch (error) {
     this.logger.printError({source:"File: menores-debida-diligencia.controller, Method: startProcessDDM", message:error.message});
      resultadoInicioDD.succeded = false;
      resultadoInicioDD.message = "Ha ocurrido un error";
      resultadoInicioDD.data = error;
    }
    this.DebidaDiligenciaMenoresService.emitirResultado(events.toEmit.resultadoIniciarDDM, payload.headers, resultadoInicioDD);
  }

  public async execTaskInfoKycs(payload: any) {
    let resultadoTarea: MessageResult = { succeded: false, message: "", data: {} };

    try {
      if (payload.tokenIsValid) {
        const result = await this.DebidaDiligenciaMenoresService.execTaskInfoKyc(payload);

        if (result) {
          resultadoTarea.succeded = true;
          resultadoTarea.message = "Proceso ejecutado Satisfactoriamente.";
          resultadoTarea.data = result;
        } else {
          resultadoTarea.succeded = false;
          resultadoTarea.message = "Ha ocurrido un error";
          resultadoTarea.data = result;
        }

      } else {
        this.logger.warn("Error al validar el token en Mensaje SISTEMA_BPM_TASK_INFO_KYC");
      }
    } catch (error) {
      this.logger.printError({source:"File: menores-debida-diligencia.controller, Method: execTaskInfoKycs", message:error.message});
      resultadoTarea.succeded = false;
      resultadoTarea.message = "Ha ocurrido un error";
      resultadoTarea.data = error;
    }
    this.DebidaDiligenciaMenoresService.emitirResultado(events.toEmit.emitirResultadoCapturaKycMenor,payload.headers,resultadoTarea);
  }

  public async execTaskCostumerDocsMenores(payload: any) {
    const resultadoTarea: MessageResult = { succeded: false, message: "", data: {} };

    try {
      if (payload.tokenIsValid) {

        const result = await this.DebidaDiligenciaMenoresService.execTaskCustomerDocs(payload);

        if (result) {
          resultadoTarea.succeded = true;
          resultadoTarea.message = "Proceso ejecutado Satisfactoriamente.";
          resultadoTarea.data = result;
        } else {
          resultadoTarea.succeded = false;
          resultadoTarea.message = "Ocurrio un error";
          resultadoTarea.data = result;
        }
      } else {
        this.logger.warn("Error al validar el token en Mensaje SISTEMA_BPM_TASK_DOCS_CUSTOMER");
      }
    } catch (error) {
      this.logger.printError({source:"File: menores-debida-diligencia.controller, Method: execTaskCostumerDocs", message:error.message});
      resultadoTarea.succeded = false;
      resultadoTarea.message = "Ha ocurrido un error";
      resultadoTarea.data = error;
    }
    this.DebidaDiligenciaMenoresService.emitirResultado(events.toEmit.emitirResultadoCapturaDocsMenor, payload.headers,resultadoTarea);
  }

  //METODOS WEB


  public async emitirResultadoDDClienteMenores(payload: any, res: Response) {
    try {
      await this.DebidaDiligenciaMenoresService.emitirResultadoDDCliente(payload);
      return res.status(HttpStatus.OK).send();
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).send();
    }
  }

  public async emitirNotificacionCapturaKycMenores(payload: any, res: Response) {
    try {
      await this.bonitaMessageService.notificarInicioTareaHumana(payload, events.toEmit.emitirCapturaKycMenor);
      return res.status(HttpStatus.OK).send();
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).send();
    }
  }

  
  public async emitirNotificacionCapturaDocsMenores(payload: any, res: Response) {
    try {
      await this.bonitaMessageService.notificarInicioTareaHumana(payload, events.toEmit.emitirCapturaDocsMenor);
      return res.status(HttpStatus.OK).send();
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).send();
    }
  }
}
