// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { RouterCuentaDigital } from '../../../src/components/cuenta-digital/router-cuenta-digital';
import { CuentaDigitalController } from '../../../src/components/cuenta-digital/cuenta-digital.controller';
import { Logger } from "../../../src/modules/common/logger/services/logger.service";
import { Response } from 'express';
import { BonitaMessageService } from '../../../src/modules/common/bonita/service/bonita-message.service';
import { CuentaDigitalService } from '../../../src/components/cuenta-digital/cuenta-digital.service';



jest.mock('../../../src/components/cuenta-digital/cuenta-digital.controller');
// Mockear AppLogger dentro del archivo de prueba
jest.mock('../../../src/modules/common/logger/services/logger.service', () => {
    return {
        Logger: jest.fn().mockImplementation(() => ({
            validateMissingKeys: jest.fn(),
        })),
    };
});


function createMockResponse() {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnThis();
    res.json = jest.fn().mockReturnThis();
    res.send = jest.fn().mockReturnThis();
    res.req = { headers: { Authorization: 'Bearer mockAccessToken' } } as any; // Mock de la cabecera

    return res as Response;
}


describe('RouterCuentaDigital', () => {
    let router: RouterCuentaDigital;
    let controller: CuentaDigitalController;
    let loggerMock: jest.Mocked<Logger>;
    let serviceMock: jest.Mocked<CuentaDigitalService>;
    let bonitaMessageServiceMock: jest.Mocked<BonitaMessageService>;
    const originalEnv = process.env;

    beforeEach(async () => {

        serviceMock = {
            emitirResultadoPrecalificacionWf: jest.fn(),
            EmitirResultadoRiesgos: jest.fn(),
        } as unknown as jest.Mocked<CuentaDigitalService>;

        loggerMock = {
            printError: jest.fn(),
            printLog: jest.fn(),
            printInfo: jest.fn(),
            printWarning: jest.fn(),
            setDetails: jest.fn(),
        } as unknown as jest.Mocked<Logger>;

        bonitaMessageServiceMock = {
            sendMessage: jest.fn(),
        } as unknown as jest.Mocked<BonitaMessageService>;


        //controller = new CuentaDigitalController(loggerMock, serviceMock, bonitaMessageServiceMock);
        controller = {
            emitirNotificacion: jest.fn(),
        } as unknown as jest.Mocked<CuentaDigitalController>;
        
        router = new RouterCuentaDigital(controller);
    });
    afterEach(() => {
        // Restaurar el estado original de las variables de entorno
        process.env = originalEnv;
    });


    it('should be defined', () => {
        expect(router).toBeDefined();
    });

    describe('emitirResultadoCuentaDigital', () => {
        it('should call emitirResultadoCuentaDigital with the correct parameters', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const data = {};

            await router.emitirNotificacion(res, data);

            expect(controller.emitirNotificacion).toHaveBeenCalledWith(data, res);
        });
    });
});
