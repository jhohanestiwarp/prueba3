// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { routerWorkflow } from '../../../src/components/workflow/router-workflow';
import { WorkflowController } from '../../../src/components/workflow/workflow.controller';
import { Response } from 'express';
import { EmitTrackingEventDTO } from 'src/components/workflow/dto/emit-tracking-event.dto';
import { FinishWorkflowDTO } from 'src/components/workflow/dto/finis-workflow.dto';

jest.mock('../../../src/components/workflow/workflow.controller');

describe('routerWorkflow', () => {
  let router: routerWorkflow;
  let controller: jest.Mocked<WorkflowController>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [routerWorkflow],
      providers: [
        {
          provide: WorkflowController,
          useValue: {
            emitirInicioWorkflow: jest.fn().mockResolvedValue({
              status: jest.fn().mockReturnThis(),
              send: jest.fn().mockReturnThis(),
            } as unknown as Response),
            emitirResultadoWorkflow: jest.fn().mockResolvedValue({
              status: jest.fn().mockReturnThis(),
              send: jest.fn().mockReturnThis(),
            } as unknown as Response),
            emitirFinalizacionProceso: jest.fn().mockResolvedValue({
              status: jest.fn().mockReturnThis(),
              send: jest.fn().mockReturnThis(),
            } as unknown as Response),
            emitirResultadoMsTarjetas: jest.fn().mockResolvedValue({
              status: jest.fn().mockReturnThis(),
              send: jest.fn().mockReturnThis(),
            } as unknown as Response),
            emitirActualizacionEstadoActividad: jest.fn().mockResolvedValue({
              status: jest.fn().mockReturnThis(),
              send: jest.fn().mockReturnThis(),
            } as unknown as Response),
            finishWorkflow: jest.fn().mockResolvedValue({
              status: jest.fn().mockReturnThis(),
              send: jest.fn().mockReturnThis(),
            } as unknown as Response),
          }
        },
      ],
    }).compile();

    router = module.get<routerWorkflow>(routerWorkflow);
    controller = module.get<WorkflowController>(WorkflowController) as jest.Mocked<WorkflowController>;
  });

  it('should be defined', () => {
    expect(router).toBeDefined();
  });

  describe('emitirInicioWorkflow', () => {
    it('should call emitirInicioWorkflow with the correct parameters', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};

      await router.emitirInicioWorkflow(res, data);

      expect(controller.emitirInicioWorkflow).toHaveBeenCalledWith(data, res);
    });

    it('should return the result of emitirInicioWorkflow', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};
      const result = res;
      controller.emitirInicioWorkflow.mockResolvedValue(result);

      const response = await router.emitirInicioWorkflow(res, data);

      expect(response).toBe(result);
    });
  });

  describe('emitirResultadoWorkflow', () => {
    it('should call emitirResultadoWorkflow with the correct parameters', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};

      await router.emitirResultadoWorkflow(res, data);

      expect(controller.emitirResultadoWorkflow).toHaveBeenCalledWith(data, res);
    });

    it('should return the result of emitirResultadoWorkflow', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};
      const result = res;
      controller.emitirResultadoWorkflow.mockResolvedValue(result);

      const response = await router.emitirResultadoWorkflow(res, data);

      expect(response).toBe(result);
    });
  });

  describe('emitirFinalizacionProceso', () => {
    it('should call emitirFinalizacionProceso with the correct parameters', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};

      await router.emitirFinalizacionProceso(res, data);

      expect(controller.emitirFinalizacionProceso).toHaveBeenCalledWith(data, res);
    });

    it('should return the result of emitirFinalizacionProceso', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};
      const result = res;
      controller.emitirFinalizacionProceso.mockResolvedValue(result);

      const response = await router.emitirFinalizacionProceso(res, data);

      expect(response).toBe(result);
    });
  });

  describe('emitirResultadoMsTarjetas', () => {
    it('should call emitirResultadoMsTarjetas with the correct parameters', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};

      await router.emitirResultadoMsTarjetas(res, data);

      expect(controller.emitirResultadoMsTarjetas).toHaveBeenCalledWith(data, res);
    });

    it('should return the result of emitirResultadoMsTarjetas', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const data = {};
      const result = res;
      controller.emitirResultadoMsTarjetas.mockResolvedValue(result);

      const response = await router.emitirResultadoMsTarjetas(res, data);

      expect(response).toBe(result);
    });

    it('should return the result of emitirActualizacionEstadoActividad', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const data: EmitTrackingEventDTO = {} as EmitTrackingEventDTO;

      const result = { message: 'ok' };

      (controller.emitirActualizacionEstadoActividad as jest.Mock).mockResolvedValue(result);

      const response = await router.emitirActualizacionEstadoActividad(res, data);

      expect(controller.emitirActualizacionEstadoActividad).toHaveBeenCalledWith(data, res);
      expect(response).toBe(result);
    });

  });

  describe('finishWorkflow', () => {
    it('should call finishWorkflow with the correct parameters', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const data = {} as FinishWorkflowDTO;

      await router.finishWorkflow(res, data);

      expect(controller.finishWorkflow).toHaveBeenCalledWith(data, res);
    });

    it('should return the result of finishWorkflow', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const data = {} as FinishWorkflowDTO;
      const result = { message: 'workflow finished' };

      (controller.finishWorkflow as jest.Mock).mockResolvedValue(result);

      const response = await router.finishWorkflow(res, data);

      expect(response).toBe(result);
    });
  });

});
