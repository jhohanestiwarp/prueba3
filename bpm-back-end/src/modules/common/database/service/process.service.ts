//import { ConflictError, NotFoundError } from "../dto/errors";
import { getConnectionManager, Not, Repository } from "typeorm";
import { Process, ProcessVersions } from "../../entities";
import { AddProcessRequest } from "../dto/process/add-process.request";
import { UpdateProcessRequest } from "../dto/process/update-process.request";
import { InjectRepository } from "@nestjs/typeorm";
import { Logger } from "../../logger/services/logger.service";


export class ProcessService {



    constructor(
        private readonly logger:Logger,
        @InjectRepository(Process)
        private _repo: Repository<Process>
    ) {
      //  const cnnManager = getConnectionManager().get();
       // this._repo = cnnManager.getRepository(Process);
    }

    private async codeExist(code: string, id: number) {
        const exists = await this._repo.count({ where: { codProcess: code, idProcess: Not(id) } });
        return exists > 0;
    }

    private async hasChilds(id: number) {
        const result = await this._repo.createQueryBuilder('pro')
        .innerJoinAndMapMany('pro.processVersions',ProcessVersions,'ver','pro.idProcess = ver.idProcess')
        .where('pro.idProcess = :id',{id:id})
        .getOne();

        return result.processVersions.length > 0;
    }

    async getOne(id: number) {
        return await this._repo.findOne({ where: { idProcess: id } });

    }

    async getOnebyCode(code: string) {
        return await this._repo.findOne({ where: { codProcess: code } });

    }

    async getAll() {
        return await this._repo.find();

    }

    async create(request: AddProcessRequest) {

        if (await this.codeExist(request.codProcess, 0)) {
         //   throw new ConflictError('There is a process with this code.');
        }

        let entity = new Process();
        try {

            Object.assign(entity, request)
            entity.codProcess = entity.codProcess.toUpperCase();
            entity = await this._repo.save(entity);
        } catch (error) {
            this.logger.printError(error);
            throw error;
        }

        return entity.idProcess;
    }

    async createFromProcessList(requests: AddProcessRequest[]){
        for (let value of requests) {
            let request = value;

            if (! await this.codeExist(request.codProcess, 0))
            {
                let entity = new Process();
                try {
                    Object.assign(entity, request);
                    entity = await this._repo.save(entity);
                } catch (error) {
                    this.logger.printError({source:"File: process.service, Method: createFromProcessList",message:error.message});
                    throw error;
                }
            }
        }
    }

    async update(request: UpdateProcessRequest) {
        if (await this.codeExist(request.codProcess, request.idProcess)) {
         //   throw new ConflictError('There is a process with this code.');
        }
        let entity = await this._repo.findOne({ where: { idProcess: request.idProcess } });
        if(entity == null){
         //   throw new NotFoundError('Process to update not found');
        }
        Object.assign(entity, request);

        entity.codProcess = entity.codProcess.toUpperCase();
        entity = await this._repo.save(entity);
    }

    async delete(idProcess: number){
        try{
            if(this.hasChilds(idProcess)){
         //       throw new ConflictError("The process you're triying to delete is in use");
            }
            const result = await this._repo.delete(idProcess);
            if(result.affected===0){
          //      throw new NotFoundError(`No process with id ${idProcess} to delete was found`);
            }
        } catch(error) {
            this.logger.printError({source:"File: process.service, Method: delete",message:error.message});
            throw error;
        }
    }
}
