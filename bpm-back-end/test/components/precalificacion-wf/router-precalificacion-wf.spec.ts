// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test, TestingModule } from '@nestjs/testing';
import { Response } from 'express';
import { PrecalificacionWfController } from '../../../src/components/precalificacion-wf/precalificacion-wf.controller';
import { routerPrecalificacionWf } from '../../../src/components/precalificacion-wf/router-precalificacion-wf';
import { Logger } from "../../../src/modules/common/logger/services/logger.service";
import { PrecalificacionWfService } from 'src/components/precalificacion-wf/precalificacion-wf.service';
import { BonitaUtilsService } from 'src/modules/common/bonita/utils/bonita-utils.service';
import { BonitaMessageService } from 'src/modules/common/bonita/service/bonita-message.service';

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
describe('routerPrecalificacionWf', () => {
    let router: routerPrecalificacionWf;
    let controller: PrecalificacionWfController;
    let loggerMock: jest.Mocked<Logger>;
    let serviceMock: jest.Mocked<PrecalificacionWfService>;
    let bonitaMessageServiceMock: jest.Mocked<BonitaMessageService>;
    const originalEnv = process.env;

    beforeEach(async () => {

        serviceMock = {
            emitirResultadoPrecalificacionWf: jest.fn(),
            EmitirResultadoRiesgos: jest.fn(),
        } as unknown as jest.Mocked<PrecalificacionWfService>;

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


        controller = new PrecalificacionWfController(loggerMock, serviceMock, bonitaMessageServiceMock);
        router = new routerPrecalificacionWf(controller);
    });
    afterEach(() => {
        // Restaurar el estado original de las variables de entorno
        process.env = originalEnv;
    });


    describe('emitirResultadoPrecalificacionWf', () => {
        it('should call emitirResultadoPrecalificacionWf method of precalificacionwfController', async () => {
            const res = createMockResponse();
            const data: any = {}; // Provide test data here

            const emitirResultadoPrecalificacionWfSpy = jest.spyOn(controller, 'emitirResultadoPrecalificacionWf');
            await router.emitirResultadoPrecalificacionWf(res, data);

            expect(emitirResultadoPrecalificacionWfSpy).toHaveBeenCalledWith(data, res);
        });
    });

    describe('emitirResultadoRiesgos', () => {
        it('should call EmitirResultadoRiesgos method of precalificacionwfController', async () => {
            const res = createMockResponse();
            const data: any = {}; // Provide test data here

            const EmitirResultadoRiesgosSpy = jest.spyOn(controller, 'EmitirResultadoRiesgos');
            await router.emitirResultadoRiesgos(res, data);

            expect(EmitirResultadoRiesgosSpy).toHaveBeenCalledWith(data, res);
        });
    });

});