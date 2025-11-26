import {  AgenciesRep, Process, ProcessInstance, ProcessVersions } from "../../entities";
import { Repository } from "typeorm";
import { AddProcessInstanceRequest } from "../dto/process-instance/add-process-instance.request";
import { UpdateProcessInstanceRequest } from "../dto/process-instance/update-process-instance.request";
import { InjectRepository } from "@nestjs/typeorm";
import { Injectable } from "@nestjs/common";



@Injectable()
export class ProcessInstanceService {


    constructor(    
        @InjectRepository(ProcessInstance)
        private _repo: Repository<ProcessInstance>,
        
        @InjectRepository(ProcessVersions)
        private _processVersion: Repository<ProcessVersions>,
        
        @InjectRepository(AgenciesRep)
        private _agencyRepRepo: Repository<AgenciesRep>,

        @InjectRepository(Process)
        private _Process: Repository<Process>,
        ) {
         //this is intentional
    }

    private async versionExists(idProcessVersion: number) {
        const count = await this._processVersion.count({ where: { idProcessVersion: idProcessVersion, isActive: true } });
        return count > 0;
    }

    private async existRep(idAgencyRep: number) {
        const count = await this._agencyRepRepo.count({ where: { idAgency: idAgencyRep } });
        return count > 0;
    }

    async getLastByCustomer(customerId: number) {
        const result = await this._processVersion.createQueryBuilder()
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idCustomer = :idCustomer", { idCustomer: customerId })
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .orderBy("ProcessInstance.idProcessInstance", "DESC")
            .getOne();
        if (result) {
            return result.processInstances[0];
        } else {
            return undefined;
        }
    }

    async getByCustomer(customerId: number, processVersion: ProcessVersions) {
        const result = await this._processVersion.createQueryBuilder()
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idCustomer = :idCustomer", { idCustomer: customerId })
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .andWhere("ProcessVersions.idProcessVersion = :idProcessVersion", { idProcessVersion: processVersion.idProcessVersion })
            .getOne();
        if (result) {
            return result.processInstances[0];
        } else {
            return undefined;
        }
    }

    async getByProcessReference(processReference: string, processVersion: ProcessVersions) {
        const result = await this._processVersion.createQueryBuilder()
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idProcessReference = :idProcessReference", { idProcessReference: processReference })
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .andWhere("ProcessVersions.idProcessVersion = :idProcessVersion", { idProcessVersion: processVersion.idProcessVersion })
            .getOne();
        if (result) {
            return result.processInstances[0];
        } else {
            return undefined;
        }
    }

    async getByProcessReferenceAndCustomer(processReference: string, customerId: number, processVersion: ProcessVersions) {
        const result = await this._processVersion.createQueryBuilder()
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idProcessReference = :idProcessReference", { idProcessReference: processReference })
            .andWhere("ProcessInstance.idCustomer = :idCustomer", { idCustomer: Number(customerId)}) // Nueva condición agregada
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .andWhere("ProcessVersions.idProcessVersion = :idProcessVersion", { idProcessVersion: processVersion.idProcessVersion })
            .getOne();
        return result ? result.processInstances[0] : undefined;
    }

    
    async getByCustomerAndProcessName(customerId: number, processName: string) {
        const result = await this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersions")
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idCustomer = :idCustomer", { idCustomer: customerId })
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .andWhere("Process.codProcess = :codProcess", { codProcess: processName })
            .orderBy("ProcessInstance.idProcessInstance", "DESC")
            .getOne();
        if (result) {
            return result.processVersions[0].processInstances[0];
        } else {
            return undefined;
        }
    }

    async getByIdProcessIntanceBPMAndProcessName(idProcessInstance: number, processName: string) {
        const result = await this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersions")
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idProcessInstanceBPM = :idProcessInstanceBPM", { idProcessInstanceBPM: idProcessInstance })
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .andWhere("Process.codProcess = :codProcess", { codProcess: processName })
            .orderBy("ProcessInstance.idProcessInstance", "DESC")
            .getOne();
        if (result) {
            return result.processVersions[0].processInstances[0];
        } else {
            return undefined;
        }
    }

    async getByProcessReferenceAndProcessName(processReference: string, processName: string) {
        const result = await this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersions")
            .innerJoinAndSelect("ProcessVersions.processInstances", "ProcessInstance")
            .where("ProcessInstance.idProcessReference = :idProcessReference", { idProcessReference: processReference })
            .andWhere("ProcessInstance.isActive = :isActive", { isActive: true })
            .andWhere("Process.codProcess = :codProcess", { codProcess: processName })
            .orderBy("ProcessInstance.idProcessInstance", "DESC")
            .getOne();
        if (result) {
            return result.processVersions[0].processInstances[0];
        } else {
            return undefined;
        }
    }

    async getByProcessInstance(id: number) {
        return this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.processInstances", "ProcessInstance")
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .leftJoinAndSelect("ProcessInstance.agencyRep", "AgenciesRep")
            .where("ProcessInstance.idProcessInstanceBPM = :idProcessInstanceBPM", { idProcessInstanceBPM: id })
            .getOne();

    }

    public async getByProcessInstanceTask(id: number,task: number) {
        return this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.processInstances", "ProcessInstance")
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .leftJoinAndSelect("ProcessInstance.agencyRep", "AgenciesRep")
            .where("ProcessInstance.idProcessInstanceBPM = :idProcessInstanceBPM", { idProcessInstanceBPM: id })
            .andWhere("ActivityStats.idActivityBPM = :idActivityBPM", {idActivityBPM: task})
            .getOne();

    }

    async getOne(id: number) {
        return this._repo.findOne({ where: { idProcessInstance: id } });

    }

    async getAll() {
        return this._repo.find();

    }

    async getAllByStageName(stageName: string) {
        return this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.processInstances", "ProcessInstance")
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessInstance.agencyRep", "AgenciesRep")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .where("ProcessStages.stageName = :stageName", { stageName: stageName })
            .getMany();


    }

    async getAllByName(processName: string) {
        return this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.processInstances", "ProcessInstance")
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessInstance.agencyRep", "AgenciesRep")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .where("Process.codProcess = :codProcess", { codProcess: processName })
            .getMany();


    }

    async getAllByStageNameAndDate(stageName: string, fechaInicio: Date, fechaFin: Date) {
        return this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.processInstances", "ProcessInstance")
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessInstance.agencyRep", "AgenciesRep")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .where("ProcessStages.stageName = :stageName", { stageName: stageName })
            .andWhere("ProcessInstance.dateStart >= :dateStart", { dateStart: fechaInicio })
            .andWhere("ProcessInstance.dateStart < :dateEnd", { dateEnd: fechaFin })
            .getMany();


    }

    async getAllByNameAndDate(processName: string, fechaInicio: Date, fechaFin: Date) {
        return this._Process.createQueryBuilder()
            .innerJoinAndSelect("Process.processVersions", "ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.processInstances", "ProcessInstance")
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessInstance.agencyRep", "AgenciesRep")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .where("Process.codProcess = :codProcess", { codProcess: processName })
            .andWhere("ProcessInstance.dateStart >= :dateStart", { dateStart: fechaInicio })
            .andWhere("ProcessInstance.dateStart < :dateEnd", { dateEnd: fechaFin })
            .getMany();


    }

    async finishProcessByProcessInstance(processInstance: ProcessInstance){
        try{
            const updateProcessInstance: UpdateProcessInstanceRequest = new UpdateProcessInstanceRequest();
            updateProcessInstance.idProcessInstance = processInstance.idProcessInstance;
            updateProcessInstance.isActive = false;
            updateProcessInstance.processCompleted = false;
            updateProcessInstance.processResult = "";
            updateProcessInstance.dateEnd = new Date();

            this.update(updateProcessInstance);
        } catch (error){
           // printError({source:"File:process-instance.service, Method: finishProcessByProcessInstance",message:error.message});
        }
    }

    async create(request: AddProcessInstanceRequest) {
        //If process version doesn't exist return bad request
        if (! await this.versionExists(request.processVersion.idProcessVersion)) {
           //throw new BadRequestError(`There is not active process version with id :${request.processVersion.idProcessVersion}`);
        }

        //If agency rep doesn't exist return bad request
        if (! await this.existRep(request.agencyRep.idAgency)) {
            //throw new BadRequestError(`There is no agency rep with id : ${request.agencyRep.idAgency}`);
        }

        let entity = new ProcessInstance();
        try {

            Object.assign(entity, request)
            entity.isActive = true;
            entity = await this._repo.save(entity);
        } catch (error) {
          //  printError({source:"File:process-instance.service, Method: create",message:error.message});
            throw error;
        }

        return entity.idProcessInstance;
    }

    async update(request: UpdateProcessInstanceRequest) {

        let entity = await this._repo.findOne({ where: { idProcessInstance: request.idProcessInstance } });
        if (entity == null) {
         //   throw new NotFoundError('Process instance to update not found');
        }
        Object.assign(entity, request);

        entity = await this._repo.save(entity);
    }
}
