import { Injectable,HttpStatus } from '@nestjs/common';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { HumanTask } from '../../modules/common/bonita/dto/human-task.dto';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { BonitaMessageService }  from '../../modules/common/bonita/service/bonita-message.service';
import { BonitaService }  from '../../modules/common/bonita/service/bonita.service';
import { ProcessInstanceService } from '../../modules/common/database/service/process-instance.service';
import { ActivityStageService } from '../../modules/common/database/service/activity-stage.service';
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { RabbitService } from "../../modules/common/rabbit/services/rabbit/rabbit.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Response } from 'express';

@Injectable()
export class LegalService {
  constructor(
    private readonly bonitaMessageService: BonitaMessageService,
    private readonly bonitaService: BonitaService,
    private readonly processInstanceService: ProcessInstanceService,
    private readonly activityStageService: ActivityStageService,
    private readonly logger: Logger,
    private readonly rabbit: RabbitService,
  ){
    //this intenctional
  }

   public async emitirListaValidacionLegal(payload: any) {
    try {
      if (payload.tokenIsValid) {
        let processesConfig: any[] = bonitaUrlCatalog.processesConfig;
        let processConfig = processesConfig.find(f => f.ProcessName === bonitaUrlCatalog.process.DebidaDiligenciaMenores);
        return await this.getTasks(payload.token, processConfig.ProcessStages.ValidacionLegalStage);       
      } else {
        this.logger.warn("Error al validar el token en Mensaje SISTEMA_BPM_OBTENER_BANDEJA_LEGAL:");
      }
    } catch (error) {
      this.logger.printError({source:"File: LEGAL.SERVICE, Method: emitirListaValidacionLegal", message:error.message});
    }
  }
  
  private async getTasks(token: any, ProcessStage): Promise<HumanTask[]> {
    try {
        let loginData = await this.bonitaService.loginBonita(token);
        return await this.bonitaMessageService.obtenerListaProcesosActivosPorStageName(loginData, ProcessStage)
    } catch (error) {
      this.logger.printError({source:"File: LEGAL.SERVICE,  Method: getTasks", message:error.message});
    }
  }

  public async execTaskValidacionLegal(payload: any) {
    try {
      const dataHT = {
        "decisionLegal": payload.data.decisionLegal,
        "_socketId": payload.headers.socketId
      }
      return await this.ejecutarTareaHumana(payload.data.idCliente, dataHT, payload.token)
    } catch (error) {
      this.logger.printError({source:"File: LEGAL.SERVICE, Method: execTaskValidacionLegal", message:error.message});
    }
  }
  public async execTaskValidacion(payload: any) {
    const resultadoTarea: MessageResult = { succeded: false, message: "", data: {} };
    try {
      if (payload.tokenIsValid) {
        const result = await this.execTaskValidacionLegal(payload);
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
          this.logger.warn("Error al validar el token en Mensaje SISTEMA_BPM_TASK_VALIDACION_LEGAL");
        }
      } catch (error) {
        this.logger.printError({source:"File: LEGAL.SERVICE, Method: execTaskValidacion", message:error.message});
        resultadoTarea.succeded = false;
        resultadoTarea.message = "Ha ocurrido un error";
        resultadoTarea.data = error;
      }
      return resultadoTarea;
    }

    public async emitirNotificacionValidacionLegal(payload: any, res: Response) {
      try {
        await this.rabbit.appEventManager.emitEncrypt(
          EventManagerMessage.Instance({ ...payload })
            .Action("SISTEMA_BPM_CAPTURA_VALIDACION_LEGAL")
            .Send(payload.data),
        );
        return res.status(HttpStatus.OK).send();
      } catch (error) {
        this.logger.printError({source:"File: LEGAL.SERVICE, Method: emitirNotificacionValidacionLegal", message:error.message});
        return res.status(HttpStatus.BAD_REQUEST).send();
      }
    }
 
  public async ejecutarTareaHumana(idCliente: number, data: any, token: any) {
    try {
      let activeProcess = await this.processInstanceService.getByCustomerAndProcessName(idCliente, bonitaUrlCatalog.process.DebidaDiligenciaMenores);
      let result: any;
      if (activeProcess) {
        let activeActivity = await this.activityStageService.getActiveActivity(activeProcess.idProcessInstance);
        if (activeActivity) {
          let login = await this.bonitaService.loginBonita(token);
          let headers = { idUserTask: activeActivity.idActivityBPM, caseId: activeProcess.idProcessInstanceBPM };
          result = await this.bonitaService.execUserTask(login, headers, data);
          return result;
        }
      }
    } catch (error) {
      this.logger.printError({source:"File: LEGAL.SERVICE, Method: ejecutarTareaHumana", message:error.message});
    }
  }

}
