import { BonitaService } from "./bonita.service"
import { HumanTask } from "../dto/human-task.dto";
import { BPMHumanTask } from "../dto/bonita/bpm-human-task.dto";
import { BPMAuthentication } from "../dto/bpm-authentication.dto";
import { ProcessInstanceService }  from "../../database/service/process-instance.service";
import { ActivityStageService }  from "../../database/service/activity-stage.service";
import { Process, ProcessInstance } from "../../entities/";
import { Injectable } from "@nestjs/common";
import { RabbitService } from "../../rabbit/services/rabbit/rabbit.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Logger } from "../../logger/services/logger.service";

@Injectable()
export class BonitaMessageService {
    obtenerListaProcesosActivos(loginData: BPMAuthentication, ProcessStage: any): HumanTask[] | PromiseLike<HumanTask[]> {
        throw new Error('Method not implemented.');
    }

    constructor(
        private readonly ProcessInstanceService: ProcessInstanceService,
        private readonly BonitaService: BonitaService,
        private readonly rabbit: RabbitService,
        private readonly activityStatsService: ActivityStageService,
        private readonly logger: Logger,
       
        ){}

    public async obtenerListaTodosProcesosActivos(loginData: BPMAuthentication, stageName = "", processName = ""): Promise<HumanTask[]> {
        try {
            const humanTasks: HumanTask[] = [];
            const bpmHumanTasks: BPMHumanTask[] = await this.BonitaService.getAllTaskList(loginData);
            for (const value of bpmHumanTasks) {
                const bpmHumanTask = value;
                const data = { processInstanceId: bpmHumanTask.caseId, parentCaseId: bpmHumanTask.parentCaseId };
                const process = await this.ProcessInstanceService.getByProcessInstanceTask(bpmHumanTask.caseId,bpmHumanTask.id);
                if (process) {
                    const processInstance = await this.getActiveProcessInstanceFromProcess(process);
                    const processStage = processInstance ? processInstance.processStages.find(f => f.isActive === true) : null;
                    const activityStat = processStage ? processStage.activityStats.find(f => f.isActive === true) : null;
                    const stname = processStage?.stageName || "";
                    if ( activityStat.idActivityBPM && (process.codProcess === processName || processName === "")) {
                        bpmHumanTask.started_by = await this.BonitaService.getUserInfoByUserName(loginData, processInstance.userStart);
                        const processData = await this.BonitaService.getProcessData(loginData, null, data);
                        humanTasks.push(await this.humanTaskList([processInstance,process,bpmHumanTask, activityStat, stname,processData]));
                    }
                }
            }
            return humanTasks;
        } catch (error) {
            this.logger.printError({ source: "File: bonita-message.service, Method: obtenerListaTodosProcesosActivos", message: error.message });
        }
    }
    public async obtenerListaProcesosActivosPorStageName(loginData: BPMAuthentication, stageName :any, processName = ""): Promise<HumanTask[]> {
        try {
            const humanTasks: HumanTask[] = [];
            let bpmHumanTasks: BPMHumanTask[]
            const activityName = await this.activityStatsService.getByStageName(stageName);
            for(const activitiNames of activityName){
                bpmHumanTasks = await this.BonitaService.getTaskListByName(loginData,activitiNames.fn_namebystagename );
                for (const value of bpmHumanTasks) {
                    const bpmHumanTask = value;
                    const process = await this.ProcessInstanceService.getByProcessInstanceTask(bpmHumanTask.caseId,bpmHumanTask.id);
                    const data = { processInstanceId: bpmHumanTask.caseId, parentCaseId: bpmHumanTask.parentCaseId,codProcess:process.codProcess };
                    if (process) {
                        const processInstance = await this.getActiveProcessInstanceFromProcess(process);
                        const processStage = processInstance.processStages.find(f => f.isActive === true);
                        const activityStat = processStage.activityStats.find(f => f.isActive === true);
                        const stname = processStage?.stageName || "";
                        if ( activityStat.idActivityBPM && (process.codProcess === processName || processName === "")) {
                            bpmHumanTask.started_by = await this.BonitaService.getUserInfoByUserName(loginData, processInstance.userStart);
                            const processData = await this.BonitaService.getProcessData(loginData, null, data);
                            humanTasks.push(await this.humanTaskList([processInstance,process,bpmHumanTask, activityStat, stname,processData]));
                        }
                    }
                }
            }
            return humanTasks;
        } catch (error) {
            this.logger.error(`:( Ha ocurrido un error enFile: bonita-message.service, Method: obtenerListaProcesosActivosPorStageName ${error.message}`);
        }
    }

    private async getActiveProcessInstanceFromProcess(proceso: Process): Promise<ProcessInstance> {
        let processInstance: ProcessInstance = new ProcessInstance()
        const processVersion = proceso.processVersions[0];
        if (processVersion) {
            processInstance = processVersion.processInstances[0];
        }
        return processInstance;
    }


    public async notificarInicioTareaHumana(payload:any, eventName: any) {
        try {

            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance({ ...payload })
                    .Action(eventName)
                    .Send(payload.data),
            );

        } catch (error) {
            this.logger.printError({ source: "File: bonita-message.service, Method: notificarInicioTareaHumana", message: error.message });
        }
    }

    public async notificarFinalizacionProceso(payload:any, eventName:string) {
        try {

            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance({ ...payload })
                    .Action(eventName)
                    .Send(payload.data),
            );

        } catch (error) {
            this.logger.printError({ source: "File: bonita-message.service, Method: notificarFinalizacionProceso", message: error.message });
        }
    }

    public async notificarAccion(payload:any, eventName: any) {
        try {

            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance({ ...payload })
                    .Action(eventName)
                    .Send(payload.data),
            );

        } catch (error) {
            this.logger.printError({ source: "File: bonita-message.service, Method: notificarAccion", message: error.message });
        }
    }

    public async emitirResultado(eventName: any, header:any, resultado:any) {
        try {
      const result={...resultado,headers:header}
          await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance(result)
              .Action(eventName)
              .Send(resultado),
              );
      
        } catch (error) {
               this.logger.printError({source:"File: bonita-message.service, Method: emitirResultado",message:error.message});
        }
      }

      private async humanTaskList(listValue){
        const [processInstance,
            process,
            bpmHumanTask,
            activityStat,
            stname,
            processData] =  listValue;
        const humanTask: HumanTask = new HumanTask();
        humanTask.idCliente = processInstance.idCustomer;
        humanTask.proceso = process.codProcess;
        humanTask.numeroSolicitud = processInstance.reference ? processInstance.reference : "";
        humanTask.processReference = processInstance.idProcessReference ? processInstance.idProcessReference : "";
        humanTask.caseId = bpmHumanTask.caseId;
        humanTask.taskId = activityStat.idActivityBPM;
        humanTask.actividadActual = bpmHumanTask.displayName;
        humanTask.asignado = bpmHumanTask.assigned_id.id > 0 ? true : false;
        humanTask.stageName = stname;
        humanTask.stageSLA = processInstance.processStages[0].stageSLA;
        humanTask.stageDateStart = processInstance.processStages[0].dateStart;
        humanTask.stageDateEnd = processInstance.processStages[0].dateEnd;
        humanTask.fechaAsignacion = activityStat.dateStart;
        humanTask.asignadoA = bpmHumanTask.assigned_id?.firstname ? `${bpmHumanTask.assigned_id?.firstname} ${bpmHumanTask.assigned_id?.lastname}`: "No Asignado" ;
        humanTask.oficial = `${bpmHumanTask.started_by.firstname} ${bpmHumanTask.started_by.lastname}`;
        humanTask.sucursal = processInstance.agencyRep ? processInstance.agencyRep.description : "";
        humanTask.processData = processData;
        
        return humanTask;
    }

    public async notificarResultadoMsTarjetas(payload:any, eventName:string) {
        try {
            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance({ ...payload })
                    .Action(eventName)
                    .Send(payload.data),
            );

        } catch (error) {
            this.logger.printError({ source: "File: bonita-message.service, Method: notificarResultadoMsTarjetas", message: error.message });
        }
    }

}
