// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { WorkflowController } from '../../../src/components/workflow/workflow.controller';
import { WorkflowService } from '../../../src/components/workflow/workflow.service';
import { BonitaMessageService } from '../../../src/modules/common/bonita/service/bonita-message.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';
import { EventIsPortalParams, EventManagerMessage, EventMessageOptions } from '@apap/event-decorator-companion';
import { IniciarDDMDto } from '../../../src/components/debida-diligencia-menor/dto/iniciar-debida-diligencia-menores.dto';
import { events } from '../../../src/components/workflow/workflow.events';
import { HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { WorkflowDTO } from '../../../src/components/dto/workflow.dto';
import { WorkflowEventDto } from 'src/components/workflow/dto/workflow-event.dto';
import { EmitTrackingEventDTO } from 'src/components/workflow/dto/emit-tracking-event.dto';

jest.mock('../../../src/components/workflow/workflow.service');
jest.mock('../../../src/modules/common/bonita/service/bonita-message.service');
jest.mock('../../../src/modules/common/logger/services/logger.service', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      validateMissingKeys: jest.fn(),
      log: jest.fn(),
      warn: jest.fn(),
      printError: jest.fn(),
      setDetails: jest.fn(),
    })),
  };
});

const payload: EventManagerMessage<WorkflowEventDto, any> = {
  action: 'start',
  sourceMs: 'unit-test',
  token: 'fake-token',
  Action: (action: string) => payload,
  data: {} as WorkflowEventDto,
  tokenIsValid: true,
  headers: {
    socketId: 'abc123',
    responseAction: 'workflow.result',
    source: 'unit-test',
    wf_meta: {
      branchId: 1
    }
  } as any,
  IsPortal: function (data: EventIsPortalParams): EventManagerMessage<WorkflowEventDto, any> {
    throw new Error('Function not implemented.');
  },
  OmitLogs: function (): EventManagerMessage<WorkflowEventDto, any> {
    throw new Error('Function not implemented.');
  },
  Success: function (data: WorkflowEventDto, options?: EventMessageOptions<any>): EventManagerMessage<WorkflowEventDto, any> {
    throw new Error('Function not implemented.');
  },
  Fail: function (message: string, data?: WorkflowEventDto, options?: EventMessageOptions<any>): EventManagerMessage<WorkflowEventDto, any> {
    throw new Error('Function not implemented.');
  },
  Send: function (data: WorkflowEventDto, options?: { metadata?: any; generateHeaders?: boolean; eventResponserName?: string; }): EventManagerMessage<WorkflowEventDto, any> {
    throw new Error('Function not implemented.');
  }
};

describe('WorkflowController', () => {
  let controller: WorkflowController;
  let service: jest.Mocked<WorkflowService>;
  let bonitaService: jest.Mocked<BonitaMessageService>;
  let logger: jest.Mocked<Logger>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WorkflowController],
      providers: [
        {
          provide: WorkflowService,
          useValue: {
            startProcessWorkflow: jest.fn(),
            execTask: jest.fn(),
            emitirResultado: jest.fn(),
            emitirResultadoWorkflow: jest.fn(),
            emitirFinalizacionProceso: jest.fn(),
            emitirInicioWorkflow: jest.fn(),
            emitirResultadoMsTarjetas: jest.fn(),
            emitMessage: jest.fn(),
          },
        },
        BonitaMessageService,
        Logger,
      ],
    }).compile();

    controller = module.get<WorkflowController>(WorkflowController);
    service = module.get<WorkflowService>(WorkflowService) as jest.Mocked<WorkflowService>;
    bonitaService = module.get<BonitaMessageService>(BonitaMessageService) as jest.Mocked<BonitaMessageService>;
    logger = module.get<Logger>(Logger) as jest.Mocked<Logger>;
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getIniciarWorkflow', () => {
    it('should call startProcess with correct payload', async () => {
      const payload = { data: new WorkflowEventDto(), tokenIsValid: true } as EventManagerMessage<WorkflowEventDto>;
      const startProcessSpy = jest.spyOn(controller, 'startProcess').mockImplementation(async () => { });
      await controller.getIniciarWorkflow(payload);
      expect(startProcessSpy).toHaveBeenCalledWith(payload);
    });
  });

  describe('startProcess', () => {
    it('should handle valid token', async () => {
      const result = { isNew: true };
      service.startProcessWorkflow.mockResolvedValue(result);
      service.emitirResultado.mockImplementation(async () => { });

      await controller.startProcess(payload);

      expect(service.startProcessWorkflow).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'start',
          token: 'fake-token',
          sourceMs: 'unit-test',
          tokenIsValid: true,
          data: expect.any(Object),
          headers: expect.objectContaining({
            socketId: 'abc123',
            responseAction: 'workflow.result',
            source: 'unit-test',
            wf_meta: expect.objectContaining({ branchId: 1 })
          })
        })
      );

      expect(service.emitirResultado).toHaveBeenCalledWith(
        events.toEmit.resultadoIniciarWorkflow,
        payload.headers,
        expect.any(Object)
      );
    });

    it('should handle invalid token', async () => {
      payload.tokenIsValid = false;
      logger.warn = jest.fn();
      service.emitirResultado.mockImplementation(async () => { });

      await controller.startProcess(payload);

      expect(service.emitirResultado).toHaveBeenCalledWith(
        events.toEmit.resultadoIniciarWorkflow,
        payload.headers,
        expect.any(Object)
      );
      expect(logger.warn).toHaveBeenCalled();
    });

    it('should handle error', async () => {
      payload.tokenIsValid = true;
      service.startProcessWorkflow.mockRejectedValue(new Error('Test Error'));
      service.emitirResultado.mockImplementation(async () => { });
      logger.printError = jest.fn();

      await controller.startProcess(payload);

      expect(service.emitirResultado).toHaveBeenCalledWith(
        events.toEmit.resultadoIniciarWorkflow,
        payload.headers,
        expect.any(Object)
      );

      expect(logger.printError).toHaveBeenCalledWith(
        expect.objectContaining({
          source: expect.stringContaining('workflow.controller'),
          message: 'Test Error'
        })
      );
    });

  });

  describe('execTask', () => {
    it('should handle valid token', async () => {
      const payload = { data: {}, tokenIsValid: true, headers: {} };
      const result = {};
      service.execTask.mockResolvedValue(result);
      service.emitirResultado.mockImplementation(async () => { });

      await controller.execTask(payload, 'EtapaWorkflow', 'EVENT_NAME');

      expect(service.execTask).toHaveBeenCalledWith(payload, 'EtapaWorkflow');
    });

    it('should handle invalid token', async () => {
      const payload = { data: {}, tokenIsValid: false, headers: {} };

      await controller.execTask(payload, 'EtapaWorkflow', 'EVENT_NAME');

      expect(logger.warn).toHaveBeenCalled();
    });

    it('should handle error', async () => {
      const payload = { data: {}, tokenIsValid: true, headers: {} };
      service.execTask.mockRejectedValue(new Error('Test Error'));
      service.emitirResultado.mockImplementation(async () => { });

      await controller.execTask(payload, 'EtapaWorkflow', 'EVENT_NAME');

      expect(logger.printError).toHaveBeenCalled();
    });
  });

  describe('emitirResultadoWorkflow', () => {
    it('should return OK on success', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {};

      service.emitirResultadoWorkflow.mockResolvedValue({ message: 'success', say: null });

      await controller.emitirResultadoWorkflow(payload, res);

      expect(service.emitirResultadoWorkflow).toHaveBeenCalledWith(payload);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return BAD_REQUEST on failure', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {};

      service.emitirResultadoWorkflow.mockRejectedValue(new Error('Test Error'));

      await controller.emitirResultadoWorkflow(payload, res);

      expect(service.emitirResultadoWorkflow).toHaveBeenCalledWith(payload);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(res.send).toHaveBeenCalled();
    });
  });

  describe('emitirFinalizacionProceso', () => {
    it('should return OK on success', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {};

      bonitaService.notificarFinalizacionProceso.mockResolvedValue(Promise.resolve());

      await controller.emitirFinalizacionProceso(payload, res);

      expect(bonitaService.notificarFinalizacionProceso).toHaveBeenCalledWith(payload, expect.any(String));
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return BAD_REQUEST on failure', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {};

      bonitaService.notificarFinalizacionProceso.mockRejectedValue(new Error('Test Error'));

      await controller.emitirFinalizacionProceso(payload, res);

      expect(bonitaService.notificarFinalizacionProceso).toHaveBeenCalledWith(payload, expect.any(String));
      expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(res.send).toHaveBeenCalled();
    });
  });

  describe('emitirInicioWorkflow', () => {
    it('should return OK on success', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {};

      bonitaService.notificarAccion.mockResolvedValue(undefined);

      await controller.emitirInicioWorkflow(payload, res);

      expect(bonitaService.notificarAccion).toHaveBeenCalledWith(payload, events.toEmit.emitirInicioWorkflow);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return BAD_REQUEST on failure', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {};

      bonitaService.notificarAccion.mockRejectedValue(new Error('Test Error'));

      await controller.emitirInicioWorkflow(payload, res);

      expect(bonitaService.notificarAccion).toHaveBeenCalledWith(payload, events.toEmit.emitirInicioWorkflow);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(res.send).toHaveBeenCalled();
    });
  });

  describe('emitirResultadoMsTarjetas', () => {
    it('should return OK on success', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {
        data: {
          statusCode: 200,
          success: true,
          successMlv: true,
        },
      };

      bonitaService.notificarResultadoMsTarjetas.mockResolvedValue();

      await controller.emitirResultadoMsTarjetas(payload, res);

      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return BAD_REQUEST on failure', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;
      const payload = {
        data: {
          statusCode: 500,
          success: false,
          successMlv: false,
        },
      };

      bonitaService.notificarResultadoMsTarjetas.mockRejectedValue(new Error('Test Error'));

      await controller.emitirResultadoMsTarjetas(payload, res);

      expect(bonitaService.notificarResultadoMsTarjetas).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(res.send).toHaveBeenCalled();
    });
  });

  describe('emitirActualizacionEstadoActividad', () => {
    it('should return OK on success', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const payload = { mock: 'data' } as unknown as EmitTrackingEventDTO;

      service.emitMessage.mockResolvedValue(undefined);

      await controller.emitirActualizacionEstadoActividad(payload, res);

      expect(service.emitMessage).toHaveBeenCalledWith(
        payload,
        events.toEmit.emitirActualizacionEstadoActividad
      );
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith(undefined);
      expect(res.send).toHaveBeenCalled();
    });


    it('should return BAD_REQUEST on failure', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const payload = { mock: 'data' } as unknown as EmitTrackingEventDTO;

      // Mock del servicio para fallar
      service.emitMessage.mockRejectedValue(new Error('Test Error'));

      try {
        await controller.emitirActualizacionEstadoActividad(payload, res);
      } catch (err) {
        // Validaciones
        expect(service.emitMessage).toHaveBeenCalled();
        expect(logger.printError).toHaveBeenCalledWith(
          expect.objectContaining({
            source: expect.stringContaining('emitirActualizacionEstadoActividad'),
            message: 'Test Error',
          })
        );
      }
    });
  });

  describe('finishWorkflow', () => {
    it('should return OK on success', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const payload = { mock: 'finish' } as any;
      const result = { message: 'workflow finished' };

      (service.emitMessage as jest.Mock).mockResolvedValue(result as any);

      const response = await controller.finishWorkflow(payload, res);

      expect(service.emitMessage).toHaveBeenCalledWith(
        payload,
        events.toEmit.finalizarWorkflow,
      );

      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith(result);
      expect(res.send).toHaveBeenCalled();
      expect(response).toBe(res);
    });

    it('should log error and rethrow on failure', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
        send: jest.fn().mockReturnThis(),
      } as unknown as Response;

      const payload = { mock: 'finish' } as any;
      const error = new Error('Test Error');

      service.emitMessage.mockRejectedValue(error);

      await expect(controller.finishWorkflow(payload, res)).rejects.toThrow(error);

      expect(logger.printError).toHaveBeenCalledWith(
        expect.objectContaining({
          source: expect.stringContaining('workflow.controller.ts, Method: finishWorkflow'),
          message: 'Test Error',
        }),
      );
    });
  });

});
