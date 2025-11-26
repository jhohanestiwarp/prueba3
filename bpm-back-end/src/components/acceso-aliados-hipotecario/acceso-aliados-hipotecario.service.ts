import { Injectable } from '@nestjs/common';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { BonitaMessageService } from '../../modules/common/bonita/service/bonita-message.service';
import { BonitaService } from './../../modules/common/bonita/service/bonita.service';
import { ProcessVersions } from '../../entities/process-version.entity';
import { ActivityStageService } from '../../modules/common/database/service/activity-stage.service';
import { ProcessInstanceService } from '../../modules/common/database/service/process-instance.service';
import { EventManagerMessage } from '@apap/event-decorator-companion';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { Logger }from "../../modules/common/logger/services/logger.service";
import { events } from './acceso-aliados-hipotecario.events';
import { AccesoAliadosHipotecario } from './dto/AccesoAliadosHipotecarioDto';
import { accesoAliadosHipotecarioContracts } from './acceso-aliados-hipotecario.contracts';
import { BonitaUtilsService } from '../../modules/common/bonita/utils/bonita-utils.service';

@Injectable()
export class AccesoAliadosHipotecarioService {
    constructor(
        private readonly bonitaMessageService: BonitaMessageService,
        private readonly bonitaService: BonitaService,
        private readonly bonitaUtilsService: BonitaUtilsService,
        private readonly processInstanceService: ProcessInstanceService,
        private readonly activityStatsService: ActivityStageService,
        private readonly rabbit: RabbitService,
        private readonly logger: Logger,
      ) {
        //is intenctional
      }

      public async startProcessAAH(accesoAliadosHipotecario: AccesoAliadosHipotecario,payload: any) {
        try {
            const login = await this.bonitaService.loginBonita(payload.token);
            const userFederationData = await login.getUserFederationData();

            const processList = await this.bonitaService.getProcessList(login); 
            const processAAH: ProcessVersions = processList.filter(x => x.process.codProcess === bonitaUrlCatalog.process.AccesoAliadosHipotecario)[0];
            let processData = this.setDataStage(payload, "StartProcess");
            const instanceData = await this.bonitaService.startProcess(login, processAAH, processData, accesoAliadosHipotecario.numeroIdentificacion,true)
           
            if (instanceData.caseId > 0) {
                let headers = {};
                let data = { processInstanceId: instanceData.caseId };
                let processData = await this.bonitaService.getProcessData(login, headers, data);
                instanceData.processData = processData;
            }
            return instanceData;
        }
        catch (error) {
            this.logger.printError({ source: "File: acceso-aliados-hipotecario.services, Method: startProcessAccesoAliadoHipotecario", message: error.message });
        }
      }

  //eventos actividades
  public async emitirResultado(eventName: any, header: any, resultado: any) {
    try {
        const result = { ...resultado, headers: header }
        await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance(result)
                .Action(eventName)
                .Send(resultado),
        );

    } catch (error) {
        this.logger.printError({ source: "File: AcessoAliadosHipotecario.services, Method: emitirResultado", message: error.message });
    }
}

        // utilidades
        private async emitEventSuccess(payload: any, eventName: string) {
          await this.rabbit.appEventManager.emitEncrypt(
              EventManagerMessage.Instance({ ...payload })
                  .Action(eventName)
                  .Success({ message: "message received !", say: payload.data })
          );
      }

      private setDataStage(payload: any, stageName: string): object {
        let data = accesoAliadosHipotecarioContracts[stageName](payload);
        return data;
    }


        public async emitirResultadoListaInternas(payload: any) {
            try {
                await this.emitEventSuccess(payload, events.toEmit.emitirResultadoListaInternas);
                return { message: "message received !", say: payload.data };
            } catch (error) {
                this.logger.printError({ source: "File: acceso-aliados-hipotecario.services, Method: emitirResultadoListaInternas", message: error.message });
            }
        }

        public async emitirResultadoListaExternas(payload: any) {
            try {
                await this.emitEventSuccess(payload, events.toEmit.emitirResultadoListaExternas);
                return { message: "message received !", say: payload.data };
            } catch (error) {
                this.logger.printError({ source: "File: acceso-aliados-hipotecario.services, Method: emitirResultadoListaExternas", message: error.message });
            }
        }

        public async emitirResultadoActividadJudicial(payload: any) {
            try {
                await this.emitEventSuccess(payload, events.toEmit.emitirResultadoActividadJudicial);
                return { message: "message received !", say: payload.data };
            } catch (error) {
                this.logger.printError({ source: "File: acceso-aliados-hipotecario.services, Method: emitirResultadoActividadJudicial", message: error.message });
            }
        } 
        
        public async emitirResultadoConsultas(payload: any) {
            try {
                await this.emitEventSuccess(payload, events.toEmit.emitirResultadoConsultas);
                return { message: "message received !", say: payload.data };
            } catch (error) {
                this.logger.printError({ source: "File: acceso-aliados-hipotecario.services, Method: emitirResultadoConsultas", message: error.message });
            }
        }        




        
}
