import { Injectable } from '@nestjs/common';
import { DatabaseAccessRepository } from './database-access.repository';

@Injectable()
export class DatabaseAccessService {
    constructor(private databaseAccessRepository: DatabaseAccessRepository) {}
    

    async ejecutarProcedimientoStartActivity(data: any): Promise<any> {
      return this.databaseAccessRepository.ejecutarProcedimientoStartActivity(data);
    }

    async ejecutarProcedimientoEndActivity(data: any): Promise<any> {
      return this.databaseAccessRepository.ejecutarProcedimientoEndActivity(data);
    } 

    async ejecutarProcedimientoStartProcessInstance(data: any): Promise<any> {
      return this.databaseAccessRepository.ejecutarProcedimientoStartProcessInstance(data);
    }

    async ejecutarProcedimientoEndProcessInstance(data: any): Promise<any> {
      return this.databaseAccessRepository.ejecutarProcedimientoEndProcessInstance(data);
    }

    async ejecutarProcedimientoStartProcessStage(data: any): Promise<any> {
      return this.databaseAccessRepository.ejecutarProcedimientoStartProcessStage(data);
    }
}