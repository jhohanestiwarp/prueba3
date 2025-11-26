// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { RouterAfiliacionCanalesCuentaDigital } from '../../../src/components/afiliacion-canales-cuenta-digital/router-afiliacion-canales-cuenta-digital';
import { AfiliacionCanalesCuentaDigitalController } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.controller';
import { Logger } from "../../../src/modules/common/logger/services/logger.service";
import { Response } from 'express';
import { BonitaMessageService } from '../../../src/modules/common/bonita/service/bonita-message.service';
import { AfiliacionCanalesCuentaDigitalService } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.service';



jest.mock('../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.controller');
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


describe('RouterAfiliacionCanalesCuentaDigital', () => {
    let router: RouterAfiliacionCanalesCuentaDigital;
    let controller: AfiliacionCanalesCuentaDigitalController;
    let loggerMock: jest.Mocked<Logger>;
    let serviceMock: jest.Mocked<AfiliacionCanalesCuentaDigitalService>;
    let bonitaMessageServiceMock: jest.Mocked<BonitaMessageService>;
    const originalEnv = process.env;

    beforeEach(async () => {

        serviceMock = {
            emitirResultadoPrecalificacionWf: jest.fn(),
            EmitirResultadoRiesgos: jest.fn(),
        } as unknown as jest.Mocked<AfiliacionCanalesCuentaDigitalService>;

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


        //controller = new AfiliacionCanalesCuentaDigitalController(loggerMock, serviceMock, bonitaMessageServiceMock);
        controller = {
            emitirResultadoAfiliacionCanalesCuentaDigital: jest.fn(),
        } as unknown as jest.Mocked<AfiliacionCanalesCuentaDigitalController>;
        
        router = new RouterAfiliacionCanalesCuentaDigital(controller);
    });
    afterEach(() => {
        // Restaurar el estado original de las variables de entorno
        process.env = originalEnv;
    });


    it('should be defined', () => {
        expect(router).toBeDefined();
    });

    describe('emitirResultadoAfiliacionCanalesCuentaDigital', () => {
        it('should call emitirResultadoAfiliacionCanalesCuentaDigital with the correct parameters', async () => {
            const res = {
                status: jest.fn().mockReturnThis(),
                send: jest.fn().mockReturnThis(),
            } as unknown as Response;
            const data = {};

            await router.emitirResultadoAfiliacionCanalesCuentaDigital(res, data);

            expect(controller.emitirResultadoAfiliacionCanalesCuentaDigital).toHaveBeenCalledWith(data, res);
        });

        it('should return the result of emitirResultadoAfiliacionCanalesCuentaDigital', async () => {
            const res = createMockResponse();
            const data: any= {};
            const result = { message: 'success' };
            const EmitirResultadoRiesgosSpy = jest.spyOn(controller, 'emitirResultadoAfiliacionCanalesCuentaDigital');

            const response = await router.emitirResultadoAfiliacionCanalesCuentaDigital(res, data);

            expect(EmitirResultadoRiesgosSpy).toHaveBeenCalledWith(data, res);
        });
    });
});
