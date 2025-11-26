import { Injectable } from '@nestjs/common';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { BonitaMessageService } from '../../modules/common/bonita/service/bonita-message.service';
import { BonitaService } from './../../modules/common/bonita/service/bonita.service';
import { IniciarDDMDto } from './dto/iniciar-debida-diligencia-menores.dto';
import { ProcessVersions } from '../../entities/process-version.entity';
import { ActivityStageService } from '../../modules/common/database/service/activity-stage.service';
import { ProcessInstanceService } from '../../modules/common/database/service/process-instance.service';
import { EventManagerMessage } from '@apap/event-decorator-companion';
import { events } from './ddm.event';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { Logger }from "../../modules/common/logger/services/logger.service";



@Injectable()
export class DebidaDiligenciaMenoresService {
  constructor(
    private readonly bonitaMessageService: BonitaMessageService,
    private readonly bonitaService: BonitaService,
    private readonly processInstanceService: ProcessInstanceService,
    private readonly activityStatsService: ActivityStageService,
    private readonly rabbit: RabbitService,
    private readonly logger: Logger,
  ) {
    //is intenctional
  }

  public async startProcessDDM(persona: IniciarDDMDto, payload: any) {
    try {
      const login = await this.bonitaService.loginBonita(payload.token);
      const userFederationData = await login.getUserFederationData();

      const processList = await this.bonitaService.getProcessList(login); //falta metodo en bonitaservice
      const processDD: ProcessVersions = processList.filter(x => x.process.codProcess === bonitaUrlCatalog.process.DebidaDiligenciaMenores)[0];

      const processData = {
        "bdmDebidaDiligenciaInput": {
          "persona": persona
        },
        "userSocketId": payload.headers.socketId,
        "userIdSucursal": userFederationData.idSucursal,
        "canalSolicitud": persona?.canalSolicitud ? persona.canalSolicitud : "Portal Corporativo"
      }

      const instanceData = await this.bonitaService.startProcess(login, processDD, processData, persona.idCliente)

      if (instanceData.caseId > 0) {
        const headers = {};
        const data = { processInstanceId: instanceData.caseId };

        const processData = await this.bonitaService.getProcessData(login, headers, data);

        instanceData.processData = processData;
      }

      return instanceData;
    }
    catch (error) {
      this.logger.printError({source:"File: debida-diligencia.services-menores, Method: startProcessDDM", message:error.message});
    }
  }


  public async execTaskInfoKyc(payload: any) {
    try {
      let dataHT = {
        "bdmDebidaDiligenciaInput": {
          "persona": payload.data.persona,
          "informacionesTransaccionales": payload.data.informacionesTransaccionales
        },
        "_socketId": payload.headers.socketId
      }

      return await this.ejecutarTareaHumanaDD(payload.data.idCliente, dataHT, payload.token)


    } catch (error) {
      this.logger.printError({source:"File: debida-diligencia.services-menores, Method: execTaskInfoKyc", message:error.message});
    }
  }

  public async ejecutarTareaHumanaDD(idCliente: number, data: any, token: any) {
    try {
      let activeProcess = await this.processInstanceService.getByCustomerAndProcessName(idCliente, bonitaUrlCatalog.process.DebidaDiligenciaMenores);

      let result: any;

      if (activeProcess) {
        let activeActivity = await this.activityStatsService.getActiveActivity(activeProcess.idProcessInstance);

        if (activeActivity) {
          let login = await this.bonitaService.loginBonita(token);
          let headers = { idUserTask: activeActivity.idActivityBPM, caseId: activeProcess.idProcessInstanceBPM };

          result = await this.bonitaService.execUserTask(login, headers, data);

          return result;
        }
      }
    } catch (error) {
      this.logger.printError({source:"File: debida-diligencia.services-menores, Method: ejecutarTareaHumanaDD", message:error.message});
    }
  }
  public async execTaskCustomerDocs(payload: any) {
    try {
      const dataHT = {
        "_socketId": payload.headers.socketId
      }

      return await this.ejecutarTareaHumanaDD(payload.data.idCliente, dataHT, payload.token)

    } catch (error) {
      this.logger.printError({source:"File: debida-diligencia.services-menores, Method: execTaskCustomerDocs", message:error.message});
    }
  }

  //METODOS WEB bonita
  public async emitirResultadoDDCliente(payload: any) {
    try {
      await this.rabbit.appEventManager.emitEncrypt(
        EventManagerMessage.Instance({ ...payload })
          .Action(events.toEmit.resultadoDDClienteMenor)
          .Send( payload.data ),
      );
      return { message: "message received !", say: payload.data };
    } catch (error) {
      this.logger.printError({source:"File: debida-diligencia.services-menores, Method: emitirResultadoDDCliente", message:error.message});
    }
  }

//eventos actividades
public async emitirResultado(eventName: any, header:any, resultado:any) {
  try {
const result={...resultado,headers:header}
    await this.rabbit.appEventManager.emitEncrypt(
      EventManagerMessage.Instance(result)
        .Action(eventName)
        .Send(resultado),
        );

  } catch (error) {
    this.logger.printError({source:"File: debida-diligencia.services-menores, Method: emitirResultado", message:error.message});
  }
}

}