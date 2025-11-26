// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { PrecalificacionWfController } from '../../../src/components/precalificacion-wf/precalificacion-wf.controller';
import { PrecalificacionWfService } from '../../../src/components/precalificacion-wf/precalificacion-wf.service';
import { BonitaMessageService } from '../../../src/modules/common/bonita/service/bonita-message.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';
import { EventManagerMessage } from '@apap/event-decorator-companion';
import { IniciarDDMDto } from '../../../src/components/debida-diligencia-menor/dto/iniciar-debida-diligencia-menores.dto';
import { events } from '../../../src/components/precalificacion-wf/precalificacion-wf.events';
import { HttpStatus } from '@nestjs/common';
import { Response } from 'express';

jest.mock('../../../src/components/precalificacion-wf/precalificacion-wf.service');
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

describe('PrecalificacionWfController', () => {
    let controller: PrecalificacionWfController;
    let service: jest.Mocked<PrecalificacionWfService>;
    let bonitaService: jest.Mocked<BonitaMessageService>;
    let logger: jest.Mocked<Logger>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PrecalificacionWfController],
            providers: [
                {
                    provide: PrecalificacionWfService,
                    useValue: {
                        startProcessPrecalificacionWf: jest.fn(),
                        execTask: jest.fn(),
                        emitirResultado: jest.fn(),
                        emitirResultadoRiesgos: jest.fn(),
                        emitirResultadoPrecalificacionWf: jest.fn(),
                    },
                },
                BonitaMessageService,
                Logger,
            ],
        }).compile();

        controller = module.get<PrecalificacionWfController>(PrecalificacionWfController);
        service = module.get<PrecalificacionWfService>(PrecalificacionWfService) as jest.Mocked<PrecalificacionWfService>;
        bonitaService = module.get<BonitaMessageService>(BonitaMessageService) as jest.Mocked<BonitaMessageService>;
        logger = module.get<Logger>(Logger) as jest.Mocked<Logger>;
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('getIniciarPrecalificacionWf', () => {
        it('should call startProcess with correct payload', async () => {
            const payload = { data: new IniciarDDMDto(), tokenIsValid: true } as EventManagerMessage<IniciarDDMDto>;
            const startProcessSpy = jest.spyOn(controller, 'startProcess').mockImplementation(async () => { });
            await controller.getIniciarPrecalificacionWf(payload);
            expect(startProcessSpy).toHaveBeenCalledWith(payload);
        });
    });

    describe('startProcess', () => {
        it('should handle valid token', async () => {
            const payload = { data: {}, tokenIsValid: true, headers: {} };
            const result = { isNew: true };
            service.startProcessPrecalificacionWf.mockResolvedValue(result);
            service.emitirResultado.mockImplementation(async () => { });

            await controller.startProcess(payload);

            expect(service.startProcessPrecalificacionWf).toHaveBeenCalledWith(payload.data, payload);
            expect(service.emitirResultado).toHaveBeenCalledWith(events.toEmit.resultadoIniciarPrecalificacionWf, payload.headers, expect.any(Object));

        });

        it('should handle invalid token', async () => {
            const payload = { data: {}, tokenIsValid: false, headers: {} };
            service.emitirResultado.mockImplementation(async () => { });

            await controller.startProcess(payload);

            expect(service.emitirResultado).toHaveBeenCalledWith(events.toEmit.resultadoIniciarPrecalificacionWf, payload.headers, expect.any(Object));
            expect(logger.warn).toHaveBeenCalled();
        });

        it('should handle error', async () => {
            const payload = { data: {}, tokenIsValid: true, headers: {} };
            service.startProcessPrecalificacionWf.mockRejectedValue(new Error('Test Error'));
            service.emitirResultado.mockImplementation(async () => { });

            await controller.startProcess(payload);

            expect(service.emitirResultado).toHaveBeenCalledWith(events.toEmit.resultadoIniciarPrecalificacionWf, payload.headers, expect.any(Object));
            expect(logger.printError).toHaveBeenCalled();
        });
    });

    describe('execTask', () => {
        it('should handle valid token', async () => {
            const payload = { data: {}, tokenIsValid: true, headers: {} };
            const result = {};
            service.execTask.mockResolvedValue(result);
            service.emitirResultado.mockImplementation(async () => { });

            await controller.execTask(payload, 'EtapaPrecalificacionWf', 'SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF');

            expect(service.execTask).toHaveBeenCalledWith(payload, 'EtapaPrecalificacionWf');
        });

        it('should handle invalid token', async () => {
            const payload = { data: {}, tokenIsValid: false, headers: {} };

            await controller.execTask(payload, 'EtapaPrecalificacionWf', 'EVENT_NAME');

            expect(logger.warn).toHaveBeenCalled();
        });

        it('should handle error', async () => {
            const payload = { data: {}, tokenIsValid: true, headers: {} };
            service.execTask.mockRejectedValue(new Error('Test Error'));
            service.emitirResultado.mockImplementation(async () => { });

            await controller.execTask(payload, 'EtapaPrecalificacionWf', 'SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF');

            expect(logger.printError).toHaveBeenCalled();
        });
    });

    describe('emitirResultadoRiesgos', () => {
        it('should return OK on success', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const payload = {
                data: {}
            };

            service.emitirResultadoRiesgos.mockImplementation(async () => {
                return {
                    message: 'success',
                    say: {}
                };
            });

            await controller.EmitirResultadoRiesgos(payload, res);

            expect(service.emitirResultadoRiesgos).toHaveBeenCalledWith(payload);
            expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
            expect(res.send).toHaveBeenCalled();
        });

        it('should return BAD_REQUEST on failure', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const payload = {};

            service.emitirResultadoRiesgos.mockRejectedValue(new Error('Test Error'));

            await controller.EmitirResultadoRiesgos(payload, res);

            expect(service.emitirResultadoRiesgos).toHaveBeenCalledWith(payload);
            expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
            expect(res.send).toHaveBeenCalled();
        });
    });

    describe('emitirResultadoPrecalificacionWf', () => {
        it('should return OK on success', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const payload = {
                data: {}
            };

            service.emitirResultadoPrecalificacionWf.mockImplementation(async () => {
                return {
                    message: 'success',
                    say: {}
                };

            });

            await controller.emitirResultadoPrecalificacionWf(payload, res);

            expect(service.emitirResultadoPrecalificacionWf).toHaveBeenCalledWith(payload);
            expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
            expect(res.send).toHaveBeenCalled();
        });

        it('should return BAD_REQUEST on failure', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const payload = {};

            service.emitirResultadoPrecalificacionWf.mockRejectedValue(new Error('Test Error'));

            await controller.emitirResultadoPrecalificacionWf(payload, res);

            expect(service.emitirResultadoPrecalificacionWf).toHaveBeenCalledWith(payload);
            expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
            expect(res.send).toHaveBeenCalled();
        });
    });
});
