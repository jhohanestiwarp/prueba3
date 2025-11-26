import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { InjectEntityManager } from '@nestjs/typeorm';

@Injectable()
export class DatabaseAccessRepository {
  constructor(@InjectEntityManager() private entityManager: EntityManager) { }

  async ejecutarProcedimientoStartActivity(data: any): Promise<any> {
    return this.entityManager.query('CALL public.bpm_startactivity($1, $2, $3, $4, $5, $6)', [data.processInstanceId, data.activityInstanceId, data.userExecution, data.humanTask, data.activityName, data.activityCatchMessageName]);
  }

  async ejecutarProcedimientoEndActivity(data: any): Promise<any> {
    return this.entityManager.query('CALL public.bpm_endactivity($1, $2, $3)', [data.activityId, data.userExecution, data.isSlaAccomplished])
  }

  async ejecutarProcedimientoStartProcessInstance(data: any): Promise<any> {
    return this.entityManager.query('CALL public.bpm_startprocessinstance($1, $2, $3, $4, $5, $6, $7, $8, $9)', [data.version, data.customerId, data.processReference, data.processInstanceBPM, data.userStart, data.agencyCode, data.initialStageName, data.initialStageSLA, data.processInstanceReference])
  }

  async ejecutarProcedimientoEndProcessInstance(data: any): Promise<any> {
    return this.entityManager.query('CALL public.bpm_endprocessinstance($1, $2, $3)', [data.processInstanceBPM, data.processCompleted, data.processResult])
  }

  async ejecutarProcedimientoStartProcessStage(data: any): Promise<any> {
    return this.entityManager.query('CALL public.bpm_startprocessstage($1, $2, $3)',[data.processInstanceBPM, data.initialStageName, data.initialStageSLA])
  }
}