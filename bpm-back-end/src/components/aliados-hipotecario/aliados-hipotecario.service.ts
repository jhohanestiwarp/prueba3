import { Injectable } from '@nestjs/common';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { BonitaMessageService } from '../../modules/common/bonita/service/bonita-message.service';
import { BonitaService } from '../../modules/common/bonita/service/bonita.service';
import { ProcessVersions } from '../../entities/process-version.entity';
import { ActivityStageService } from '../../modules/common/database/service/activity-stage.service';
import { ProcessInstanceService } from '../../modules/common/database/service/process-instance.service';
import { EventManagerMessage } from '@apap/event-decorator-companion';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { HumanTask } from '../../modules/common/bonita/dto/human-task.dto';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { events } from './aliados-hipotecario.events';
import { AliadosHipotecarioSimple } from './dto/AliadosHipotecarioSimple.dto';
import { aliadosHipotecarioContracts } from './aliados-hipotecario.contracts';
import { BonitaUtilsService } from '../../modules/common/bonita/utils/bonita-utils.service';

@Injectable()
export class AliadosHipotecarioService {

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

    public async startProcessAH(identificationNumber: string, aliado: number, payload: any) {
        try {
            const login = await this.bonitaService.loginBonita(payload.token);
            const userFederationData = await login.getUserFederationData();

            const processList = await this.bonitaService.getProcessList(login);
            const processAH: ProcessVersions = processList.filter(x => x.process.codProcess === bonitaUrlCatalog.process.AliadosHipotecario)[0];
            let processData = this.setDataStage(payload, (payload.data.type === "simple" ? "StartProcessSimple" : "StartProcessPrecalificar"));
            const instanceData = await this.bonitaService.startProcessReferenceAndCustomer(login, processAH, processData, identificationNumber,aliado);

            if (instanceData.caseId > 0) {
                let headers = {};
                let data = { processInstanceId: instanceData.caseId };
                let processData = await this.bonitaService.getProcessData(login, headers, data);
                instanceData.processData = processData;
            }
            return instanceData;
        }
        catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.services, Method: startProcessAliadoHipotecario", message: error.message });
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
            this.logger.printError({ source: "File: AliadosHipotecario.services, Method: emitirResultado", message: error.message });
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
        let data = aliadosHipotecarioContracts[stageName](payload);
        return data;
    }

    public async execTaskAutorizacionOTP(payload: any) {
        try {
            let processData = this.setDataStage(payload, "AutorizacionOTP");
            return await this.execHumanTask(payload.data.caseId, processData, payload.token);
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.services, Method: execTaskAutorizacionOTP", message: error.message });
        }
    }

    public async execTaskBandejaSolicitud(payload: any) {
        try {
            let processData = this.setDataStage(payload, "BandejaSolicitud");
            return await this.execHumanTask(payload.data.caseId, processData, payload.token, true);
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.services, Method: execTaskBandejaSolicitud", message: error.message });
        }
    }

    public async execHumanTask(caseId: number,  data: any, token: any, asign = false) {
        try {
            let activeProcess = await this.processInstanceService.getByIdProcessIntanceBPMAndProcessName(caseId, bonitaUrlCatalog.process.AliadosHipotecario);

            let result: any;

            if (activeProcess) {
                let activeActivity = await this.activityStatsService.getActiveActivity(activeProcess.idProcessInstance);

                if (activeActivity) {
                    let login = await this.bonitaService.loginBonita(token);
                    let headers = { idUserTask: activeActivity.idActivityBPM, caseId: activeProcess.idProcessInstanceBPM };

                    if (asign) {
                        await this.bonitaService.assignHumanTask(login, activeActivity.idActivityBPM.toString());
                    }
                    result = await this.bonitaService.execUserTask(login, headers, data);

                    return result;
                }
            }
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.services, Method: execHumanTask", message: error.message });
        }
    }

    public async emitirListaTareasAH(payload: any) {
        try {
            if (payload.tokenIsValid) {
                let processesConfig: any[] = bonitaUrlCatalog.processesConfig;
                let processConfig = processesConfig.find(f => f.ProcessName === bonitaUrlCatalog.process.AliadosHipotecario);
                const result = await this.getTasks(payload.token, processConfig.ProcessStages.AliadosHipotecarioBandejaSolicitudStage);
                await this.rabbit.appEventManager.emitEncrypt(
                    EventManagerMessage.Instance({ ...payload })
                        .Action(events.toEmit.emitirBandejaAH)
                        .Send(result)
                );
            } else {
                this.logger.warn(`Error al validar el token en Mensaje ${events.toRecive.searchTaskAH}: `);
            }
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.services, Method: emitirListaTareasAH", message: error.message });
        }
    }
    
    private async getTasks(token: any, ProcessStage:any): Promise<HumanTask[]> {
        try {
            let loginData = await this.bonitaService.loginBonita(token);
            return await this.bonitaMessageService.obtenerListaProcesosActivosPorStageName(loginData, ProcessStage, bonitaUrlCatalog.process.AliadosHipotecario);
        } catch (error) {
          this.logger.printError({source:"File: aliados-hipotecario.services,  Method: getTasks", message:error.message});
        }
      }

    // METODOS WEB BONITA

    public async emitirAsignacionAH(payload: any) {
        try {
            return await this.bonitaMessageService.notificarInicioTareaHumana(payload, events.toEmit.emitirAsignacionAH);
        } catch (error) {
            this.logger.printError({ source: "File: aliadosHipotecario.services, Method: emitirAsignacionAH", message: error.message });
        }
    }

}
