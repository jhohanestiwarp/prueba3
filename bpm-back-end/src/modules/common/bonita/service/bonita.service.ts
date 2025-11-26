import axios from 'axios';
import { Injectable } from '@nestjs/common';
import { BPMAuthentication } from '../dto/bpm-authentication.dto';
import { BPMLoginData } from '../dto/bpm-login-data.dto';
import { bonitaUrlCatalog } from '../config/bonita-url-catalog.config';
import  bonitaConfig  from "../config/bonita.config";
import BonitaRepository from '../bonita.repository';
import { TipoURL } from '../TipoUrl';
import { BPMHumanTask } from '../dto/bonita/bpm-human-task.dto';
import jwtHelper from '../../helpers/jwt-helper';
import { UserFederation } from '../dto/user-federation.dto';
import { CommentsCreatorHistoryService } from '../../database/service/comments-creator-history.service';
import { ProcessVersions } from '../../entities';
import { ProcessService } from '../../database/service/process.service';
import { ProcessVersionService } from '../../database/service/process-version.service';
import { AddProcessRequest } from '../../database/dto/process/add-process.request';
import { AddProcessVersionRequest } from '../../database/dto/process-version/add-process-version.request';
import { ProcessInstanceService } from '../../database/service/process-instance.service';
import { ActivityStageService } from '../../database/service/activity-stage.service';
import { Logger } from "../../logger/services/logger.service";


@Injectable()
export class BonitaService {

    constructor(
        private readonly CommentsCreatorHistoryService: CommentsCreatorHistoryService,
        private readonly processVersion:ProcessVersionService,
        private readonly processServices:ProcessService,
        private readonly processInstanceService:ProcessInstanceService,
        private readonly activityStatsService:ActivityStageService,
        private readonly logger: Logger
        ){}
    public async loginBonita(token: any,impersonated_user?: any): Promise<BPMAuthentication>{
        const bpmLoginData: BPMLoginData = BPMLoginData.getBPMLoginDataInstance();
        const bpmAuthentication: BPMAuthentication = new BPMAuthentication();
        const decodedToken = JSON.parse(JSON.stringify(await jwtHelper.decodeToken(token)));
        const tokenData = decodedToken.payload;
        let cookies: string[] = [];
        let cookie = "";
        let bpmApiToken = "";
        let userData: any = {};
        const config = bonitaConfig();
        try{
            if(bpmLoginData.isLoggedIn){
                cookie = await bpmLoginData.getCookies();
                bpmApiToken = await bpmLoginData.getBpmApiToken();
                await axios.get(bonitaUrlCatalog.get.users.userData,{
                    baseURL: config.bonitaServiceConfig.BASE_URL,
                    headers: {Cookie: cookie}
                }).then((value)=>{
                    if(!userData?.userName) bpmLoginData.isLoggedIn = false;
                    userData = value.data;
                }).catch((error)=>{
                    if (error.response.status === 401) bpmLoginData.isLoggedIn = false;
                    else this.logger.printError({source:"File: bonita.services, Method: loginBonita",message: error.message})
                });
                await bpmAuthentication.setLoginData(userData, cookie, bpmApiToken);
            }
            if(!bpmLoginData.isLoggedIn){
                const optionsLogin = await BonitaRepository.getLoginOptions(bpmLoginData);
                await axios(optionsLogin).then((response)=>{
                    cookies = response.headers["set-cookie"];
                    [cookie,bpmApiToken]=(this.cookieAndApiToken(cookies));
                }).catch((error)=>{
                    this.logger.printError({source:"File: bonita.services, Method: loginBonita",message: error.message});
                });
                await axios.get(bonitaUrlCatalog.get.users.userData, {
                    baseURL: config.bonitaServiceConfig.BASE_URL,
                    headers: {Cookie: cookie}
                }).then((value) => {
                    userData = value.data;
                }).catch((error) => {
                    this.logger.printError({source:"File: bonita.services, Method: loginBonita",message: error.message});
                });
                await bpmLoginData.setLoginData(cookie, bpmApiToken);
                await bpmAuthentication.setLoginData(userData, cookie, bpmApiToken);
            }
            await this.getUserFederationData(bpmAuthentication, tokenData, token);
        }catch(error){
            this.logger.printError({source:"File: bonita.services, Method: loginBonita",message: error.message});
        }
       return bpmAuthentication;
    }
    public async getAllTaskList(loginData: BPMAuthentication, page = 0): Promise<BPMHumanTask[]> {
        let result: any[];
        try {

            const optionsCM = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.tasks.humanTasksAll, loginData)
            optionsCM.url = optionsCM.url.replace(":page", page);

            await axios(optionsCM).then(async (responseCM) => {
                result = responseCM.data;
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.services, Method: getAllTaskList",message: error.message})
            });
        } catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: getAllTaskList",message:error.message});
        }
        return result;

    }
    public async getTaskListByName(loginData: BPMAuthentication, name: string, page = 0): Promise<BPMHumanTask[]> {
        let result: [];
        try {
                const optionsCM = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.tasks.humanTasksByName, loginData)
                optionsCM.url = optionsCM.url.replace(":page", page);
               optionsCM.url = optionsCM.url.replace(":name", name);
                await axios(optionsCM).then(async (responseCM) => {
                    result = responseCM.data;
                }).catch((error) => {
                    this.logger.printError({source:"File: bonita.services, Method: getTaskListByName",message: error.message})
                });
        } catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: getAllTaskList",message:error.message});
        }
        return result;
    }
    public async getUserFederationData(loginData: BPMAuthentication, tokenData: any, jwtToken: any){
        try{
             let userFederationData: any = {};
             const optionsUserFederation = await BonitaRepository.getOptionsAxio(TipoURL.GET, 
                bonitaUrlCatalog.get.users.userFederationData, loginData);
             optionsUserFederation.url =optionsUserFederation.url.replace(":userName", tokenData.preferred_username);

             await axios(optionsUserFederation).then((response)=>{
                const resp = response.data[0];
                if(resp){
                    userFederationData = resp;
                }
             }).catch((error)=>{

             });
             if(tokenData.daoCode !== undefined && tokenData.daoCode !== null){
                const daoCode = String(tokenData.daoCode);
                userFederationData.idSucursal = daoCode.length >= 9 ? daoCode.substring(7, 9) : "001";
                if(userFederationData.idSucursal === "17" || userFederationData.idSucursal === "")
                    userFederationData.idSucursal = "001";
            }else{
                userFederationData.idSucursal = "001";
            }
            loginData.setUserFederationData(userFederationData);
        }catch(error){
            this.logger.printError({source:"File: bonita.services, Method: getUserFederationData",message: error.message});
        }
    }
    private cookieAndApiToken(cookies:any){
        let cookie="";
        let bpmApiToken=""
        for (const value of cookies) {
            cookie += value.includes(";") ? value.split(";")[0] + "; ": value +"; ";
            if(value.includes("X-Bonita-API-Token")){
                bpmApiToken = value.includes(";")? value.split(";")[0].trim():
                    bpmApiToken+value.trim();
            }
        }
        return [cookie, bpmApiToken]
    }
    public async getCommentsListByCaseId(loginData: BPMAuthentication, processInstanceId: string): Promise<any> {
        let result: any;
        try {
            const optionsCM = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.cases.caseComments, loginData)
            optionsCM.url = optionsCM.url.replace(":processInstance", processInstanceId);
            await axios(optionsCM).then(async (responseCM) => {
                if (responseCM.data) {
                    result = responseCM.data.filter(c => c.userId.userName !== "System");
                    for (const value of result) {
                        const item = value;
                        const queryResult = await this.CommentsCreatorHistoryService.getOne(item);
                        if (queryResult) {
                            item.userId.userName = queryResult.userName;
                                item.userId.firstname = queryResult.first_name;
                                item.userId.lastname = queryResult.last_name;
                        }
                    }
                }
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: getCommentsListByCaseId",message:error.message});
            });
        } catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: getCommentsListByCaseId",message:error.message});
        }

        return result;
    }
    public async getProcessData(loginData: BPMAuthentication, headers: any, data: any): Promise<any> {
        let result: any;
        try {
            const optionsDD = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.cases.caseStorages, loginData);
            optionsDD.url = optionsDD.url.replace(":caseId", data.processInstanceId);

            await axios(optionsDD).then(async (response) => {
                const resultCT = response.data;
                let objCT: any;

                if(data.codProcess==bonitaUrlCatalog.process.AliadosHipotecario){
                    for (const ref in resultCT) {
                        objCT = resultCT[ref];
                        break
                    }
                }else{

                    for (const ref in resultCT) {
                        if (resultCT[ref]?.storageId) {
                            objCT = resultCT[ref];
                            break;
                        }
                    }
                }


                const optionsST = await BonitaRepository.getOptionsAxio(TipoURL.GET, objCT.link, loginData);

                await axios(optionsST).then(async (responseST) => {
                    result = responseST.data;
                    const links: any[] = result.links;
                    const relations = [];
                    if (links) {
                        for (const value of links) {
                            const relation = { RelationName: "", RelationData: {} };
                            const link: any = value;
                            const nameRelation = link.rel;
                            const optionsLK = await BonitaRepository.getOptionsAxio(TipoURL.GET, link.href, loginData);
                            await axios(optionsLK).then((responseLK) => {
                                relation.RelationName = nameRelation;
                                relation.RelationData = responseLK.data;
                                relations.push(relation);
                            }).catch((error) => {
                                this.logger.printError({source:"File: bonita.service, Method: getProcessData",message:error.message})
                            });
                        }
                        result.Relations = relations;
                    }
                }).catch((error) => {
                    this.logger.printError({source:"File: bonita.service, Method: getProcessData",message:error.message})
                });
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: getProcessData",message:error.message});
            });

            result.Comments = await this.getCommentsListByCaseId(loginData, data.processInstanceId)

        }
        catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: getProcessData",message:error.message});
        }
        const caseVariables: any[] = [];
        const optionsCV = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.cases.caseVariables, loginData);
        optionsCV.url = optionsCV.url.replace(":processInstance", data.processInstanceId);

        await axios(optionsCV).then(async (responseCV) => {
            caseVariables.push(...responseCV.data);
        }).catch((error) => {
            this.logger.printError({source:"File: bonita.service, Method: getProcessData",message:error.message})
        });

        if (data.parentCaseId !== undefined && data.parentCaseId !== data.processInstanceId) {
            const optionsPCV = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.cases.caseVariables, loginData);
            optionsPCV.url = optionsPCV.url.replace(":processInstance", data.parentCaseId);

            await axios(optionsPCV).then(async (responsePCV) => {
                caseVariables.push(...responsePCV.data);
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: getProcessData",message:error.message})
            });
        }

        result.ProcessVariables = caseVariables;
        return result;
    }
    public async getUserInfoByUserName(loginData: BPMAuthentication, userNameToSearch: string): Promise<UserFederation> {
        let result: UserFederation;
        try {
            const optionsUserFederation = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.users.userFederationData, loginData);
            optionsUserFederation.url = optionsUserFederation.url.replace(":userName", userNameToSearch);

            await axios(optionsUserFederation).then((response) => {
                result = response.data[0];
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: getUserInfoByUserName",message:error.message})
            })
        }
        catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: getUserInfoByUserName",message:error.message});
        }
        return result;
    }

    public async getProcessList(loginData: BPMAuthentication): Promise<ProcessVersions[]> {
        let result: ProcessVersions[] = [];
        let bpmProcess: JSON[];
        try {
            let optionsProcessList = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.process.processList, loginData);
            await axios(optionsProcessList).then((response) => {
                bpmProcess = response.data;
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: getProcessList",message:error.message})
            });

            let bpmProcessList: AddProcessRequest[] = [];
            let bpmProcessVersionList: AddProcessVersionRequest[] = [];
            let processesConfig: any[] = bonitaUrlCatalog.processesConfig;
            for (let value of bpmProcess) {
                let bpmValue = value;
                if (bpmProcessList.filter(x => x.codProcess === bpmValue["name"]).length === 0) {
                    let processRequest: AddProcessRequest = new AddProcessRequest();
                    let processConfig = processesConfig.find(f => f.ProcessName === bpmValue["name"])
                    if (processConfig) {
                        processRequest.codProcess = bpmValue["name"];
                        processRequest.description = bpmValue["displayName"];
                        processRequest.processPrefix = processConfig.ProcessPrefix;
                        bpmProcessList.push(processRequest);
                    }
                }
            }
           await this.processServices.createFromProcessList(bpmProcessList);
            for (const element of bpmProcess) {
                let bpmValue = element;
                let processRequest: AddProcessVersionRequest = new AddProcessVersionRequest();
                if (bpmProcessList.find(p => p.codProcess === bpmValue["name"])) {
                    processRequest.process = await this.processServices.getOnebyCode(bpmValue["name"]);
                    processRequest.isActive = bpmValue["activationState"] === "ENABLED" ? true : false;
                    processRequest.version = bpmValue["id"];
                    bpmProcessVersionList.push(processRequest);
                }
            }
            await this.processVersion.updateProcessVersions(bpmProcessVersionList);
            result = await this.processVersion.getAllActive();
        }
        catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: getProcessList",message:error.message});
        }
        return result;
    }

    public async startProcess(
        loginData: BPMAuthentication,
        processVersion: ProcessVersions,
        data: any,
        idReference: any,
        findByProcessReference = false
    ): Promise<any> {
        const result: any = { caseId: 0, isNew: true, actividadActual: "", processData: {} };
    
        try {
            const activeProcess = findByProcessReference
                ? await this.processInstanceService.getByProcessReference(idReference.toString(), processVersion)
                : await this.processInstanceService.getByCustomer(parseInt(idReference), processVersion);
    
            return await this.startProcessCore(loginData, processVersion, data, activeProcess);
        } catch (error: any) {
            result.messageError = error.response?.data || error.message;
            this.logger.printError({ source: "File: bonita.service, Method: startProcess", message: result.messageError });
            return result;
        }
    }
  
    public async startProcessReferenceAndCustomer(
        loginData: BPMAuthentication,
        processVersion: ProcessVersions,
        data: any,
        idReference: any,
        customer: any
    ): Promise<any> {
        const result: any = { caseId: 0, isNew: true, actividadActual: "", processData: {} };
    
        try {
            const activeProcess = await this.processInstanceService.getByProcessReferenceAndCustomer(
                idReference.toString(),
                customer,
                processVersion
            );
    
            return await this.startProcessCore(loginData, processVersion, data, activeProcess);
        } catch (error: any) {
            result.messageError = error.response?.data || error.message;
            this.logger.printError({
                source: "File: bonita.service, Method: startProcessReferenceAndCustomer",
                message: result.messageError
            });
            return result;
        }
    }
    
    private async startProcessCore(
        loginData: BPMAuthentication,
        processVersion: ProcessVersions,
        data: any,
        activeProcess: any
    ): Promise<any> {
        const result: any = { caseId: 0, isNew: true, actividadActual: "", processData: {} };
    
        try {
            const userFederationData = await loginData.getUserFederationData();
            let crearCasoNuevo = !activeProcess;
    
            if (activeProcess) {
                const activeActivity = await this.activityStatsService.getActiveActivity(activeProcess.idProcessInstance);
    
                if (!activeActivity) {
                    this.processInstanceService.finishProcessByProcessInstance(activeProcess);
                    crearCasoNuevo = true;
                } else {
                    const optionsAP = await BonitaRepository.getOptionsAxio(TipoURL.GET, bonitaUrlCatalog.get.cases.caseInfo, loginData);
                    optionsAP.url = optionsAP.url.replace(":caseId", activeProcess.idProcessInstanceBPM);
                    optionsAP.data = data;
    
                    try {
                        const response = await axios(optionsAP);
                        if (response.status === 200) {
                            crearCasoNuevo = false;
                            result.caseId = activeProcess.idProcessInstanceBPM;
                            result.isNew = false;
                            result.actividadActual = activeActivity.activityName;
                        } else {
                            this.processInstanceService.finishProcessByProcessInstance(activeProcess);
                            crearCasoNuevo = true;
                        }
                    } catch (error) {
                        this.processInstanceService.finishProcessByProcessInstance(activeProcess);
                        crearCasoNuevo = true;
                    }
                }
            }
    
            if (crearCasoNuevo) {
                const optionsNC = await BonitaRepository.getOptionsAxio(TipoURL.POST, bonitaUrlCatalog.post.instantiateProcess, loginData);
                optionsNC.url = optionsNC.url.replace(":processId", processVersion.version);
                optionsNC.url = optionsNC.url.replace(":userId", userFederationData.id);
                optionsNC.data = data;
    
                try {
                    const response = await axios(optionsNC);
                    result.caseId = response.data.caseId;
                    result.isNew = true;
                } catch (error) {
                    result.messageError = error.response?.data || error.message;
                    this.logger.printError({ source: "File: bonita.service, Method: startProcessCore", message: error.message });
                }
            }
        } catch (error) {
            result.messageError = error.response?.data || error.message;
            this.logger.printError({ source: "File: bonita.service, Method: startProcessCore", message: error.message });
        }
    
        return result;
    }
    

    public async execUserTask(loginData: BPMAuthentication, headers: any, data: any): Promise<any> {

        const result = {
            caseId: headers.caseId,
            isComplete: false
        };

        try {
            const userFederationData = await loginData.getUserFederationData();

            const optionsDD = await BonitaRepository.getExecHumanTaskAxioOptions(loginData, headers, data);
            optionsDD.url = optionsDD.url.replace(":idTask", headers.idUserTask);
            optionsDD.url = optionsDD.url.replace(":userId", userFederationData.id.toString());

            await axios(optionsDD).then((response) => {
                result.isComplete = true
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: execUserTask",message:error.message});
            });
        }
        catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: execUserTask",message:error.message});
        }

        return result;
    }

    public async assignHumanTask(loginData: BPMAuthentication, taskId: any): Promise<JSON> {
        let result: JSON;

        try {
            const userFederationData = await loginData.getUserFederationData();

            const config = await BonitaRepository.getOptionsAxio(TipoURL.PUT, bonitaUrlCatalog.put.assignHumanTasks, loginData);
            config.url = config.url.replace(":taskId", taskId);
            config.data = { "assigned_id": userFederationData.id.toString() };

            await axios(config).then((response) => {
                result = response.data;
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: assignHumanTask",message:error.message})
            });

        } catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: assignHumanTask",message:error.message});
        }

        return result;
    }

    public async sendMessage(loginData: BPMAuthentication, headers: any, data: any): Promise<JSON> {

        let result: JSON;

        try {

            const optionsDD = await BonitaRepository.getSendMessageAxioOptions(loginData, headers, data);

            await axios(optionsDD).then((response) => {
                result = response.data;
            }).catch((error) => {
                this.logger.printError({source:"File: bonita.service, Method: sendMessage",message:error.message})
            });
        }
        catch (error) {
            this.logger.printError({source:"File: bonita.service, Method: sendMessage",message:error.message});
        }

        return result;
    }
}
