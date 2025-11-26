// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Response } from 'express';
import { EstatusSolicitud } from 'src/components/externals-rest/dto/estado-solicitud.dto';
import { UserInformation } from '../../../src/components/externals-rest/dto/affiliate-user.dto';
import { ConsultaCreacionEnT24 } from '../../../src/components/externals-rest/dto/consulta-creacion-en-t24.dto';
import { CuentaAhorrosVivasParametersDto } from '../../../src/components/externals-rest/dto/cuenta-ahorros-vivas-parameters.dto';
import { DatosContactoParametersDto } from '../../../src/components/externals-rest/dto/datos-contacto-parameters.dto';
import { DatosProductoParametersDto } from '../../../src/components/externals-rest/dto/datos-producto-parameters.dto';
import { PreevaluadosParametersDto } from '../../../src/components/externals-rest/dto/preevaluados-parameters.dto';
import { ProspectoParametersDto } from '../../../src/components/externals-rest/dto/prospecto-parameters.dto';
import { ExternalRestController } from '../../../src/components/externals-rest/external-rest.controller';
import { ExternalRestService } from '../../../src/components/externals-rest/external-rest.service';
import { routerExternalRest } from '../../../src/components/externals-rest/router-external-rest';
import { Logger } from "../../../src/modules/common/logger/services/logger.service";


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

describe('routerExternalRest', () => {
    let router: routerExternalRest;
    let controller: ExternalRestController;
    let serviceMock: jest.Mocked<ExternalRestService>;
    let loggerMock: jest.Mocked<Logger>;
    const originalEnv = process.env;

    beforeEach(async () => {

        serviceMock = {
            consultaEmbozado: jest.fn(),
            consultaOfertasRiesgo: jest.fn().mockResolvedValue({ someData: 'data' }),
            consultaCuentasAhorroVivas: jest.fn(),
            consultaDatosContacto: jest.fn(),
            affiliateUser: jest.fn(),
            consultaDatosProducto: jest.fn(),
            ConsultaPreevaluado: jest.fn(),
            consultaProspecto: jest.fn(),
            searchClientT24InMsSolicitudes: jest.fn(),
        } as unknown as jest.Mocked<ExternalRestService>;

        loggerMock = {
            printError: jest.fn(),
            printLog: jest.fn(),
            printInfo: jest.fn(),
            printWarning: jest.fn(),
            setDetails: jest.fn(),
        } as unknown as jest.Mocked<Logger>;

        controller = new ExternalRestController(loggerMock, serviceMock);

        router = new routerExternalRest(controller);
    });
    afterEach(() => {
        // Restaurar el estado original de las variables de entorno
        process.env = originalEnv;
    });


    describe('consultaOfertasRiesgo', () => {
        it('should call externalRestController.consultaOfertasRiesgo with the correct parameters', async () => {
            const res = createMockResponse();
            const queryParams: PreevaluadosParametersDto = {} as PreevaluadosParametersDto;

            const spy = jest.spyOn(controller, 'consultaOfertasRiesgo');
            await router.consultaOfertasRiesgo(res, queryParams);

            expect(spy).toHaveBeenCalledWith(queryParams, res);
            expect(res.status).toHaveBeenCalledWith(200);
        });
    });

    describe('consultaCuentasAhorroVivas', () => {
        it('should call externalRestController.consultaCuentasAhorroVivas with the correct parameters', async () => {
            const res = createMockResponse();
            const queryParams: CuentaAhorrosVivasParametersDto = {} as CuentaAhorrosVivasParametersDto;

            const spy = jest.spyOn(controller, 'consultaCuentasAhorroVivas');
            await router.consultaCuentasAhorroVivas(res, queryParams);

            expect(spy).toHaveBeenCalledWith(queryParams, res);
        });
    });
    describe('consultaDatosContacto', () => {
        it('should call externalRestController.consultaDatosContacto with the correct parameters', async () => {
            const res = createMockResponse();
            const queryParams: DatosContactoParametersDto = {} as DatosContactoParametersDto;

            const spy = jest.spyOn(controller, 'consultaDatosContacto');
            await router.consultaDatosContacto(res, queryParams);

            expect(spy).toHaveBeenCalledWith(queryParams, res);
        });
    });

    describe('createUser', () => {
        it('should call externalRestController.createUser with the correct parameters', async () => {
            const res = createMockResponse();
            const data: UserInformation = {} as UserInformation;

            const spy = jest.spyOn(controller, 'affiliateUser');
            await router.createUser(res, data);

            expect(spy).toHaveBeenCalledWith(data, res);
        });
    });

    describe('consultaDatosProducto', () => {
        it('should call externalRestController.consultaDatosProducto with the correct parameters', async () => {
            const res = createMockResponse();
            const queryParams: DatosProductoParametersDto = {} as DatosProductoParametersDto;

            const spy = jest.spyOn(controller, 'consultaDatosProducto');
            await router.consultaDatosProducto(res, queryParams);

            expect(spy).toHaveBeenCalledWith(queryParams, res);
        });
    });

    describe('consultaProspecto', () => {
        it('should call externalRestController.consultaProspecto with the correct parameters', async () => {
            const res = createMockResponse();
            const queryParams: ProspectoParametersDto = {} as ProspectoParametersDto;

            const spy = jest.spyOn(controller, 'consultaProspecto');
            await router.consultaProspecto(res, queryParams);

            expect(spy).toHaveBeenCalledWith(queryParams, res);
        });
    });
    describe('searchClientT24InMsSolicitudes', () => {
        it('should call externalRestController.searchClientT24InMsSolicitudes with the correct parameters', async () => {
            const res = createMockResponse();
            const data: ConsultaCreacionEnT24 = {
                cedula: '1234567890',
                caseId: 1
            };

            const spy = jest.spyOn(controller, 'searchClientT24InMsSolicitudes');
            await router.searchClientT24InMsSolicitudes(res, data);

            expect(spy).toHaveBeenCalledWith(data, res);
        });
    });
    // Add more test cases for other methods in the ExternalRestService
    
    describe('emitirEstadoSolicitud', () => {
        it('should call externalRestController.emitirEstadoSolicitud with the correct parameters', async () => {
            const res = createMockResponse();
            const data: EstatusSolicitud = {
                caseId: 12345, // ajusta estos valores según el tipo de datos
                status: 'aprobado'
            } as EstatusSolicitud;
    
            const spy = jest.spyOn(controller, 'emitirEstadoSolicitud');
            await router.emitirEstadoSolicitud(res, data);
    
            expect(spy).toHaveBeenCalledWith(data, res);
        });
    });
    
});
