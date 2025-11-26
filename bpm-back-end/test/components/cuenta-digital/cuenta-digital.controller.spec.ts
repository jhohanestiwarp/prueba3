// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { CuentaDigitalController } from '../../../src/components/cuenta-digital/cuenta-digital.controller';
import { CuentaDigitalService } from '../../../src/components/cuenta-digital/cuenta-digital.service';
import { BonitaMessageService } from '../../../src/modules/common/bonita/service/bonita-message.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';
import { Response } from 'express';
import { HttpStatus } from '@nestjs/common';

jest.mock('../../../src/components/cuenta-digital/cuenta-digital.service');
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

describe('CuentaDigitalController', () => {
    let controller: CuentaDigitalController;
    let service: jest.Mocked<CuentaDigitalService>;
    let bonitaService: BonitaMessageService;
    let logger: jest.Mocked<Logger>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [CuentaDigitalController],
            providers: [
                {
                    provide: CuentaDigitalService,
                    useValue: {
                        emitirNotificacion: jest.fn(),
                    },
                },
                BonitaMessageService,
                Logger,
            ],
        }).compile();

        controller = module.get<CuentaDigitalController>(CuentaDigitalController);
        service = module.get<CuentaDigitalService>(CuentaDigitalService) as jest.Mocked<CuentaDigitalService>;
        bonitaService = module.get<BonitaMessageService>(BonitaMessageService);
        logger = module.get<Logger>(Logger) as jest.Mocked<Logger>;
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });

    describe('emitirNotificacion', () => {
        it('should return OK on success', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const payload = {};

            service.emitirNotificacion.mockResolvedValue(undefined);

            await controller.emitirNotificacion(payload, res);

            expect(service.emitirNotificacion).toHaveBeenCalledWith(payload);
            expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
            expect(res.send).toHaveBeenCalled();
        });

        it('should return BAD_REQUEST on failure', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const payload = {};

            service.emitirNotificacion.mockRejectedValue(new Error('Test Error'));

            await controller.emitirNotificacion(payload, res);

            expect(service.emitirNotificacion).toHaveBeenCalledWith(payload);
            expect(res.status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
            expect(res.send).toHaveBeenCalled();
        });
    });
});
