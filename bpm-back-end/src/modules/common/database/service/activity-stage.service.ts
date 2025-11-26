import { Repository } from "typeorm";
import { ProcessStages } from "../../../../entities/process-stages.entity";
import { ProcessInstance } from "../../../../entities/process-instance.entity";
import { ActivityStats } from "../../../../entities/activity-stats.entity";

import { AddActivityStatsRequest } from "../dto/activity-stats/add-activity-stats.request";
import { UpdateActivityStatsRequest } from "../dto/activity-stats/update-activity-stats.request";
import { InjectRepository } from "@nestjs/typeorm";
import { Injectable } from "@nestjs/common";
import { Logger } from "../../logger/services/logger.service";


@Injectable()
export class ActivityStageService {

    constructor(  
        private readonly logger:Logger,
        @InjectRepository(ActivityStats) 
        private _repo: Repository<ActivityStats>,
        @InjectRepository(ProcessStages) 
        private _procStageRepo: Repository<ProcessStages>,
        @InjectRepository(ProcessInstance) 
        private _ProcessInstance: Repository<ProcessInstance>
       )
        
        {
        //this is intentional
    }
    private async existsProcStage(id: number){
       let result = await this._procStageRepo.count({where: {idProcessStage: id}});

       return result > 0;
    }
    async getOne(id: number){

        return await this._repo.findOne({where:{idActivityStat: id}});

    }

    async getByActivityInstanceId(id: number){
        return await this._repo.find({where:{idActivityBPM: id}});
        
    }
/* fix
    async getByProcessStageId(id: number){
       return await this._repo.find({where:{idProcessStage: id}});
        
    }*/

    async getActiveActivity(processInstanceId: number, activityName?: any){
        let result: ProcessInstance

        if (activityName) {
            result = await  this._ProcessInstance.createQueryBuilder()
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .where("ProcessInstance.idProcessInstance = :processInstanceId", { processInstanceId: processInstanceId })
            .andWhere("ActivityStats.activityName = :activityName", { activityName: activityName })
            .andWhere("ActivityStats.isActive = true")
            .orderBy("ActivityStats.idActivityStat", "DESC")
            .getOne();
        } else {
            result = await this._ProcessInstance.createQueryBuilder()
            .innerJoinAndSelect("ProcessInstance.processStages", "ProcessStages")
            .innerJoinAndSelect("ProcessStages.activityStats", "ActivityStats")
            .where("ProcessInstance.idProcessInstance = :processInstanceId", { processInstanceId: processInstanceId })
            .andWhere("ActivityStats.isActive = true")
            .getOne();
        }
        return result?.processStages[0]?.activityStats[0];
    }
    
    async getByStageName(name: string) {
        try{
            return await  this._ProcessInstance.query(`select fn_nameByStageName('${name}')`)
        }catch(error){
            this.logger.printError({source:"File: activity-stage.service, Method: startProcess",message:error.message});
        }
        return "";
    }

    async create(request: AddActivityStatsRequest){
        if(! await this.existsProcStage(request.processStage.idProcessStage)){
       //     throw new BadRequestError(`Process Instance with id: ${request.processStage.idProcessStage} not found`);
        }
        let entity = new ActivityStats();
        Object.assign(entity, request);

        entity.isActive = true;

        this._repo.save(entity);
        return entity.idActivityStat;
    }

    async update(request: UpdateActivityStatsRequest){
        const entity = await this._repo.findOne({where:{idActivityStat: request.idActivityStat}});
        Object.assign(entity, request);

        this._repo.save(entity);
    }

    async delete(id: number) {
        try {
            const result = await this._repo.delete(id);
            if (result.affected === 0) {
           //     throw new NotFoundError(`No activity stat with id ${id} to delete was found`);
            }
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
