import { Injectable } from "@nestjs/common";
import { ProcessInstanceService } from "../../database/service/process-instance.service";
import { ActivityStageService } from "../../database/service/activity-stage.service";
import {TaskToExecute} from "./dto/task-to-execute.dto"
import { BonitaMessageService } from '../service/bonita-message.service';
import { BonitaService } from '../service/bonita.service';
import { DataToInstance } from "./dto/data-to-instance.dto";
import { ProcessVersions } from "../../entities/process-version.entity";
import { BPMAuthentication } from "../dto/bpm-authentication.dto";
import { Logger } from "../../logger/services/logger.service"

@Injectable()
export class BonitaUtilsService {

    constructor(
        private readonly logger: Logger,
        private readonly bonitaService: BonitaService,
        private readonly processInstanceService: ProcessInstanceService,
        private readonly activityStatsService: ActivityStageService,
    ){
        //is intenctional
    }
        
    public async executeHumanTask(taskToExecute: TaskToExecute): Promise<any> {
        try {
            let activeProcess = await this.processInstanceService.getByCustomerAndProcessName(taskToExecute.idCliente, taskToExecute.processName);

            let result: any;

            if (activeProcess) {
                let activeActivity = await this.activityStatsService.getActiveActivity(activeProcess.idProcessInstance);

                if (activeActivity) {
                    let login = await this.bonitaService.loginBonita(taskToExecute.token);
                    let headers = { idUserTask: activeActivity.idActivityBPM, caseId: activeProcess.idProcessInstanceBPM };

                    result = await this.bonitaService.execUserTask(login, headers, taskToExecute.data);

                    return result;
                }
            }
        } catch (error) {
            this.logger.error(error.message);
        }
    }
    public async startProcess(dataToInstance: DataToInstance): Promise<any> {
        try {
            const login = await this.bonitaService.loginBonita(dataToInstance.token);
            const userFederationData = await login.getUserFederationData();

            const processList = await this.bonitaService.getProcessList(login); 
            const processDD: ProcessVersions = processList.filter(x => x.process.codProcess === dataToInstance.processName)[0];
            dataToInstance.data.userIdSucursal = userFederationData.idSucursal;
            
            const instanceData = await this.bonitaService.startProcess(login, processDD, dataToInstance.data, dataToInstance.persona.idCliente)

            let processedData = await this.getProcessData(instanceData, login);
            instanceData.processData = processedData;
            return instanceData;

        } catch (error) {
            this.logger.error(error.message);
            throw error;
        }
    }


    private async getProcessData(instanceData: any, login: BPMAuthentication): Promise<any> {
        if (instanceData.caseId > 0) {
            const headers = {};
            const data = { processInstanceId: instanceData.caseId };

            return await this.bonitaService.getProcessData(login, headers, data);
        }
    }
    
}