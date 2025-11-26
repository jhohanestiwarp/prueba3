import { Process } from "../../../../entities/process.entity";
import { ProcessInstance } from "../../../../entities/process-instance.entity";
import { ProcessVersions } from "../../../../entities/process-version.entity";
import { Not, Repository } from "typeorm";
import { AddProcessVersionRequest } from "../dto/process-version/add-process-version.request";
import { UpdateProcessVersionRequest } from "../dto/process-version/update-process-version.request";
import { Logger } from "../../logger/services/logger.service";
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from "@nestjs/common";
import { NotFoundError } from "../dto/errors/not-found.error";


//import { BadRequestError, ConflictError, NotFoundError } from "../dto/errors";

@Injectable()
export class ProcessVersionService {

    
    
    private readonly processInstanceRepository: Repository<Process>

    constructor(
        private readonly logger: Logger,
        @InjectRepository(ProcessVersions)
        private _repo: Repository<ProcessVersions>,
        @InjectRepository(Process)
        private _processRepo: Repository<Process>
        ) {
            //this is intentional
    }

    private async versionExists(version: string) {
        const count = await this._repo.count({ where: { version: version } });
      //  const count =1 // fix
        return count > 0;
    }

    private async exists(version: string, idProcessVersion: number) {
        const count = await this._repo.count({ where: { version: version, idProcessVersion: Not(idProcessVersion) } });
        return count > 0;
    }
    private async processExists(id: number) {
        const count = await this._processRepo.count({ where: { idProcess: id } });
        return count > 0;
    }

    private async hasChilds(id: number) {
        const result = await this._repo.createQueryBuilder('ver')
            .innerJoinAndMapMany('ver.processInstaces', ProcessInstance, 'inst', 'ver.idProcessVersion = inst.idProcessVersion')
            .where('ver.idProcessVersion = :id', { id: id })
            .getOne();

        return result.processInstances.length > 0;
    }

    async getOne(id: number) {
        return await this._repo.findOne({ where: { idProcessVersion: id } });

    }

    async getOneByCode(code: string) {
        return await this._repo.findOne({ where: { version: code, isActive: true } });

    }

    async getAllActive() {
        return await this._repo.createQueryBuilder("ProcessVersion")
            .innerJoinAndSelect("ProcessVersion.process", "process")
            .where("ProcessVersion.isActive = :isActive", { isActive: true })
            .andWhere("process.codProcess notnull")
            .getMany();
    }

    async getAll() {
        return await this._repo.find();
        
    }

    async create(request: AddProcessVersionRequest) {
        request.version = request.version.toUpperCase();

        if (! await this.processExists(request.process.idProcess)) {
        //    throw new BadRequestError(`There is no process with id :${request.process.idProcess}`);
        } else if (await this.versionExists(request.version)) {
        //    throw new ConflictError('This version exists.');
        }

        let entity = new ProcessVersions();
        try {

            Object.assign(entity, request)
            entity = await this._repo.save(entity);
        } catch (error) {
            this.logger.error(error);
            throw error;
        }

        return entity.idProcessVersion;
    }

   public async updateProcessVersions(requests: AddProcessVersionRequest[]) {
        for (let value of requests) {
            let request =  value;
            let entity = new ProcessVersions();

            if (!await this.versionExists(request.version)) {
                try {
                    await this.inactivatePreviusVersions(request.process);

                    Object.assign(entity, request)
                    entity = await this._repo.save(entity);
                } catch (error) {
                    this.logger.printError({source:"File: process-version.service, Method: updateProcessVersions",message:error.message});
                    throw error;
                }
            } else {
                try {
                    let entity = await this._repo.findOne({ where: { version: request.version } });
                    Object.assign(entity, request);
                    entity = await this._repo.save(entity);
                } catch (error) {
                    this.logger.printError({source:"File: process-version.service, Method: updateProcessVersions",message:error.message});
                    throw error;
                }
            }
        }
    }

    async inactivatePreviusVersions(processId: any){
        let versions = await this._repo.find({ relations: ["process"], where: { isActive: true, process: processId } });

        for (let value of versions){
            let version = value;
            version.isActive =  false;

            let entity = await this._repo.findOne({ where: { idProcessVersion: version.idProcessVersion } });
            if (entity == null) {
               throw new NotFoundError('Process to update not found');
            }
            Object.assign(entity, version);

            entity = await this._repo.save(entity);
        }
    }

    async update(request: UpdateProcessVersionRequest) {
        if (! await this.processExists(request.process.idProcess)) {
        //    throw new BadRequestError(`There is no process with id :${request.process.idProcess}`);
        } else if (await this.exists(request.version, request.idProcessVersion)) {
        //    throw new ConflictError('This version exists.');
        }

        let entity = await this._repo.findOne({ where: { idProcessVersion: request.idProcessVersion } });
        if (entity == null) {
        //    throw new NotFoundError('Process to update not found');
        }
        Object.assign(entity, request);

        entity = await this._repo.save(entity);
    }

    async delete(id: number) {
        try {
            if (this.hasChilds(id)) {
         //       throw new ConflictError("The process version you're triying to delete is in use");
            }
            const result = await this._repo.delete(id);
            if (result.affected === 0) {
       //         throw new NotFoundError(`No process version with id ${id} to delete was found`);
            }
        } catch (error) {
            this.logger.printError({source:"File: process-version.service, Method: delete",message:error.message});
            throw error;
        }
    }
}
