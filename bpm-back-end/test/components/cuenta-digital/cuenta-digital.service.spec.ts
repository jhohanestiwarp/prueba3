// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import "dotenv/config.js";

import { CuentaDigitalService } from "../../../src/components/cuenta-digital/cuenta-digital.service";
import { BonitaUtilsService } from '../../../src/modules/common/bonita/utils/bonita-utils.service';
import { Logger } from "../../../src/modules/common/logger/services/logger.service";
import { RabbitService } from "../../../src/modules/common/rabbit/services/rabbit/rabbit.service";


describe('CuentaDigitalService', () => {
    
    const originalEnv = process.env;
    let service: CuentaDigitalService;
    let bonitaUtilsServiceMock: jest.Mocked<BonitaUtilsService>;
    let loggerMock: jest.Mocked<Logger>;
    let rabbitServiceMock: jest.Mocked<RabbitService>
    
    beforeEach(() => {
        rabbitServiceMock = {
            appEventManager: {
                emitEncrypt: jest.fn()
            }
        } as unknown as jest.Mocked<RabbitService>;

        bonitaUtilsServiceMock = {
            executeHumanTask: jest.fn(),
            startProcess: jest.fn()
        } as unknown as jest.Mocked<BonitaUtilsService>;

        loggerMock = {
            printError: jest.fn()
        } as unknown as jest.Mocked<Logger>;

        service = new CuentaDigitalService(rabbitServiceMock, bonitaUtilsServiceMock, loggerMock);
    });
    

    describe('emitirNotificacion', () => {
        test('should emit notification successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            const result = await service.emitirNotificacion(payload);

            // Assertions
            expect(result).toEqual(mockedResponse);
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'CONTACTABILITY_SEND_EXTERNAL_NOTIFICATION');
            expect(loggerSpy).not.toHaveBeenCalled();
        });

        test('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            await service.emitirNotificacion(payload);

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({ source: "File: cuentadigital.services, Method: emitirResultadoCuentaDigital", message: mockedError.message });
        });
    });
});
