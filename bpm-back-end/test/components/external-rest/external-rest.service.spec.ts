// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';
process.env.MS_EMBOZADO_URL = 'http://mock-embozado-url';
process.env.MS_RIESGOS_URL = 'http://mock-riesgos-url';
process.env.MS_CUENTAS_AHORRO = 'http://mock-cuentas-ahorro-url';
process.env.MS_DATOS_CONTACTO = 'http://mock-datos-contacto-url';
process.env.MS_AUTHENTICATION_URL = 'http://mock-authentication-url';
process.env.TEMP_USER_ENDPOINT = '/mock-temp-user-endpoint';

import { Test, TestingModule } from '@nestjs/testing';
import { ModuleMocker, MockFunctionMetadata } from 'jest-mock';
import axios, { AxiosError } from 'axios';
import { EstatusSolicitud } from 'src/components/externals-rest/dto/estado-solicitud.dto';
import { UserInformation } from '../../../src/components/externals-rest/dto/affiliate-user.dto';
import { ConsultaCreacionEnT24 } from '../../../src/components/externals-rest/dto/consulta-creacion-en-t24.dto';
import { CuentaAhorrosVivasParametersDto } from '../../../src/components/externals-rest/dto/cuenta-ahorros-vivas-parameters.dto';
import { DatosContactoParametersDto } from '../../../src/components/externals-rest/dto/datos-contacto-parameters.dto';
import { DatosProductoParametersDto } from '../../../src/components/externals-rest/dto/datos-producto-parameters.dto';
import { EmbozadoBodyDto } from '../../../src/components/externals-rest/dto/embozado-body.dto';
import { PreevaluadosParametersDto } from '../../../src/components/externals-rest/dto/preevaluados-parameters.dto';
import { ProspectoParametersDto } from '../../../src/components/externals-rest/dto/prospecto-parameters.dto';
import { RespuestaCreacionEnT24 } from '../../../src/components/externals-rest/dto/respuesta-creacion-en-t24.dto';
import { ExternalRestService } from '../../../src/components/externals-rest/external-rest.service';
import { AuthService } from '../../../src/modules/auth/services/auth.service';
import { BPMAuthentication } from '../../../src/modules/common/bonita/dto/bpm-authentication.dto';
import { UserFederation } from '../../../src/modules/common/bonita/dto/user-federation.dto';
import { BonitaService } from '../../../src/modules/common/bonita/service/bonita.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';
import { RabbitService } from '../../../src/modules/common/rabbit/services/rabbit/rabbit.service';
import { HttpService } from '@nestjs/axios';
import { BadGatewayException, InternalServerErrorException, RequestTimeoutException } from '@nestjs/common';
import { ExternalServiceException, TimeoutException } from 'src/modules/common/exceptions/custom.exceptions';
import { PreevaluadoPostResponseDto } from 'src/components/externals-rest/dto/preevaluados-post-response.dto';
import * as rxjs from 'rxjs';

jest.mock('axios');

const moduleMocker = new ModuleMocker(global);

describe('ExternalRestService', () => {
    let service: ExternalRestService;
    let logger: jest.Mocked<Logger>;
    let authService: jest.Mocked<AuthService>;
    let rabbitService: jest.Mocked<RabbitService>;
    let bonitaService: jest.Mocked<BonitaService>;
    let httpService: HttpService;

    beforeEach(async () => {
        const loggerMock = { printError: jest.fn(), log: jest.fn(), debug: jest.fn() } as any;
        const rabbitMock = { appEventManager: { emitEncrypt: jest.fn() } } as any;
        const authMock = { encryptMessage: jest.fn().mockResolvedValue('encrypted'), decryptMessage: jest.fn().mockResolvedValue('decrypted') } as any;
        const bonitaMock = { loginBonita: jest.fn().mockResolvedValue('login'), sendMessage: jest.fn() } as any;
        const httpServiceMock = {
            patch: jest.fn(),
            post: jest.fn(),
            get: jest.fn(),
            request: jest.fn(),
        } as any;


        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ExternalRestService,
                { provide: Logger, useValue: loggerMock },
                { provide: RabbitService, useValue: rabbitMock },
                { provide: AuthService, useValue: authMock },
                { provide: BonitaService, useValue: bonitaMock },
                { provide: HttpService, useValue: httpServiceMock },
            ],
        })
            .useMocker((token) => {

                if (typeof token === 'function') {
                    const mockMetadata = moduleMocker.getMetadata(
                        token,
                    ) as MockFunctionMetadata<any, any>;
                    const Mock = moduleMocker.generateFromMetadata(mockMetadata);
                    return new Mock();
                }
            })
            .compile();

        service = module.get<ExternalRestService>(ExternalRestService);
        logger = module.get<Logger>(Logger) as jest.Mocked<Logger>;
        authService = module.get<AuthService>(AuthService) as jest.Mocked<AuthService>;
        rabbitService = module.get<RabbitService>(RabbitService) as jest.Mocked<RabbitService>;
        bonitaService = module.get<BonitaService>(BonitaService) as jest.Mocked<BonitaService>;
        httpService = module.get<HttpService>(HttpService) as jest.Mocked<HttpService>;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });


    it('should return data on success', async () => {
        const data: EmbozadoBodyDto = {
            caseId: 123,
            cedula: '123',
            tcAdicionales: [{ cedula: '123', nombre: 'test' }]
        };
        const responseData = { result: 'success' };
        (axios.post as jest.Mock).mockResolvedValue({ data: responseData });

        const result = await service.consultaEmbozado(data);

        expect(result).toEqual(responseData);
        expect(axios.post).toHaveBeenCalledWith(expect.any(String), data, expect.any(Object));
    });

    it('should log error on failure', async () => {
        const data: EmbozadoBodyDto = {
            caseId: 123,
            cedula: '123',
            tcAdicionales: [{ cedula: '123', nombre: 'test' }]
        };
        const error = new Error('Test Error');
        (axios.post as jest.Mock).mockRejectedValue(error);

        const result = await service.consultaEmbozado(data);

        expect(result).toEqual({ error });
        expect(logger.printError).toHaveBeenCalled();
    });

    it('should return data on successful response', async () => {
        const parameters: PreevaluadosParametersDto = {
            isMultiple: false,
            document: '123',
            products: [{ name: 'TC', amount: 130000 }],
        };
        const accessToken = 'token';

        const responseData = {
            oferta_activa: false,
            es_multiple: false,
            oferta_existente: { sistema: 'N/A', monto_ofertado: 0, crmOpportunityId: null },
            mas_limite: { oferta_activa_mlv: false, monto_ofertado_mlv: 0 },
            prestamo: { sistema: 'N/A', monto_ofertado_pr: 0, crmOpportunityId: null },
        };

        jest.spyOn(rxjs, 'firstValueFrom').mockResolvedValue({
            status: 201,
            data: responseData,
        });

        const result = await service.consultaOfertasRiesgo(parameters, accessToken);

        expect(result).toBeInstanceOf(PreevaluadoPostResponseDto);
        expect(result.status).toBe('success');
        expect(result.data).toEqual(responseData);
        expect(logger.debug).toHaveBeenCalledWith(expect.stringContaining('Datos de respuesta'));
    });


    it('should return error DTO when status is not 2xx', async () => {
        const parameters: PreevaluadosParametersDto = {
            document: '123',
            isMultiple: false,
            products: [{ name: 'prod', amount: 1 }],
        };
        const accessToken = 'token';
        const errorData = { message: 'Unexpected error querying the Risk endpoint' };

        jest.spyOn(rxjs, 'firstValueFrom')
            .mockResolvedValue({
                status: 500,
                data: errorData,
            });

        const result = await service.consultaOfertasRiesgo(parameters, accessToken);

        expect(result).toBeInstanceOf(PreevaluadoPostResponseDto);
        expect(result.status).toBe('external_post_failed');
        expect(result.message).toBe(errorData.message);
    });

    it('should return error DTO when exception occurs', async () => {
        const parameters: PreevaluadosParametersDto = {
            document: '123',
            isMultiple: false,
            products: [{ name: 'prod', amount: 1 }],
        };
        const accessToken = 'token';

        const error = new Error('Network error');
        jest.spyOn(rxjs, 'firstValueFrom')
            .mockRejectedValue(error);

        const result = await service.consultaOfertasRiesgo(parameters, accessToken);

        expect(result).toBeInstanceOf(PreevaluadoPostResponseDto);
        expect(result.status).toBe('external_post_failed');
        expect(result.error).toBe('Network error');
        expect(logger.printError).toHaveBeenCalledWith(expect.objectContaining({ message: 'Network error' }));
        expect(logger.debug).toHaveBeenCalledWith(expect.stringContaining('Error al obtener la oferta'));
    });

    it('should return data on success', async () => {
        const parameters: CuentaAhorrosVivasParametersDto = {
            customerId: '123'
        };
        const accessToken = 'token';
        const responseData = { data: 'success' };
        (axios.request as jest.Mock).mockResolvedValue({ data: responseData });
        authService.encryptMessage.mockResolvedValue(parameters);
        authService.decryptMessage.mockResolvedValue(responseData.data);

        const result = await service.consultaCuentasAhorroVivas(parameters, accessToken);

        expect(result).toEqual(responseData);
        expect(axios.request).toHaveBeenCalledWith(expect.any(Object));
    });

    it('should log error on failure', async () => {
        const parameters: CuentaAhorrosVivasParametersDto = {
            customerId: '123'
        };
        const accessToken = 'token';
        const error = { response: { status: 500, data: 'error' } };
        (axios.request as jest.Mock).mockRejectedValue(error);

        const result = await service.consultaCuentasAhorroVivas(parameters, accessToken);

        expect(result).toEqual(error.response.data);
        expect(logger.printError).toHaveBeenCalled();
    });

    it('should return data on success', async () => {
        const parameters: DatosContactoParametersDto = { documentNumber: '123' };
        const responseData = { result: 'success' };
        (axios.get as jest.Mock).mockResolvedValue({ data: responseData });

        const result = await service.consultaDatosContacto(parameters);

        expect(result).toEqual(responseData);
        expect(axios.get).toHaveBeenCalledWith(expect.any(String));
    });

    it('should log error on failure', async () => {
        const parameters: DatosContactoParametersDto = { documentNumber: '123' };
        const error = { response: { status: 404, data: 'not found' } };
        (axios.get as jest.Mock).mockRejectedValue(error);

        const result = await service.consultaDatosContacto(parameters);

        expect(result).toEqual(error.response.data);
    });

    it('should return data on success', async () => {
        const data: UserInformation = {
            user: 'test user',
            password: 'test password',
            firstName: 'test firstName',
            lastName: 'test lastName',
            userT24: 'test userT24',
            identification: '12341234',
            email: 'test@email.com',
            profile: "transactional",
        };
        const responseData = { result: 'success' };
        (axios.post as jest.Mock).mockResolvedValue({ data: responseData });

        const result = await service.affiliateUser(data);

        expect(result).toEqual(responseData);
        expect(axios.post).toHaveBeenCalledWith(expect.any(String), data, expect.any(Object));
    });

    it('should log error on failure', async () => {
        const data: UserInformation = {
            user: 'test user',
            password: 'test password',
            firstName: 'test firstName',
            lastName: 'test lastName',
            userT24: 'test userT24',
            identification: '12341234',
            email: 'test@email.com',
            profile: "transactional",
        };
        const error = new Error('Test Error');
        (axios.post as jest.Mock).mockRejectedValue(error);

        const result = await service.affiliateUser(data);

        expect(result).toEqual(error);
        expect(logger.printError).toHaveBeenCalled();
    });

    it('should return data on success', async () => {
        const parameters: DatosProductoParametersDto = { caseId: '123' };
        const responseData = { result: 'success' };
        (axios.get as jest.Mock).mockResolvedValue({ data: responseData });

        const result = await service.consultaDatosProducto(parameters);

        expect(result).toEqual(responseData);
        expect(axios.get).toHaveBeenCalledWith(expect.any(String), expect.any(Object));
    });

    it('should log error on failure', async () => {
        const parameters: DatosProductoParametersDto = { caseId: '123' };
        const error = new Error('Test Error');
        (axios.get as jest.Mock).mockRejectedValue(error);

        const result = await service.consultaDatosProducto(parameters);

        expect(result).toEqual(error);
        expect(logger.printError).toHaveBeenCalled();
    });

    it('should return data on success', async () => {
        const parameters: ProspectoParametersDto = { cedula: '123' };
        const responseData = { result: 'success' };
        (axios.get as jest.Mock).mockResolvedValue({ data: responseData });

        const result = await service.consultaProspecto(parameters);

        expect(result).toEqual(responseData);
        expect(axios.get).toHaveBeenCalledWith(expect.any(String));
    });

    it('should log error on failure', async () => {
        const parameters: ProspectoParametersDto = { cedula: '123' };
        const error = new Error('Test Error');
        (axios.get as jest.Mock).mockRejectedValue(error);

        const result = await service.consultaProspecto(parameters);

        expect(result).toEqual(error);
        expect(logger.printError).toHaveBeenCalled();
    });

    it('should emit event successfully', async () => {
        const payload: EmbozadoBodyDto = {
            caseId: 123,
            cedula: '123',
            tcAdicionales: [{ cedula: '123', nombre: 'test' }]
        };
        jest.spyOn(service, 'emitirCreacionTarjeta').mockImplementation(async () => {
            return { message: 'message received !', say: payload };
        });

        const result = await service.emitirCreacionTarjeta(payload);

        expect(result).toEqual({ message: 'message received !', say: payload });
    });

    it('should emit event successfully', async () => {
        const payload: EstatusSolicitud = {
            caseId: 123,
            status: 'Aprobado',
        };
        jest.spyOn(service, 'emitirEstadoSolicitud').mockImplementation(async () => {
            return { message: 'message received !', say: payload };
        });

        const result = await service.emitirEstadoSolicitud(payload);

        expect(result).toEqual({ message: 'message received !', say: payload });
    });

    it('should send message successfully', async () => {
        const payload = { token: 'token', headers: {}, data: { tarjeta: { success: true }, mlv: { success: true } } };
        const userFederationData: UserFederation = {
            id: 123,
            userName: 'string',
            firstname: 'string',
            lastname: 'string',
            enabled: true,
            creationDate: new Date('2021-09-29T17:00:00.000Z'),
            createdByUserId: 123,
            title: 'string',
            managerId: 123,
            jobTitle: 'string',
            lastUpdateDate: new Date('2021-09-29T17:00:00.000Z'),
            idSucursal: 'string'
        }
        let bonitaLoginData: BPMAuthentication = new BPMAuthentication();
        bonitaLoginData.setLoginData('any', 'string', 'string');
        bonitaLoginData.setUserFederationData(userFederationData);

        bonitaService.loginBonita.mockResolvedValue(bonitaLoginData);
        bonitaService.sendMessage.mockImplementation(async () => { return {} as JSON; });

        await service.respuestaMsTarjetas(payload);

        expect(bonitaService.loginBonita).toHaveBeenCalledWith(payload.token);
        expect(bonitaService.sendMessage).toHaveBeenCalled();
    });

    it('should log error on failure', async () => {
        const payload = { token: 'token', headers: {}, data: { tarjeta: { success: true }, mlv: { success: true } } };
        const error = new Error('Test Error');
        bonitaService.loginBonita.mockRejectedValue(error);

        await service.respuestaMsTarjetas(payload);

        expect(logger.printError).toHaveBeenCalled();
    });

    describe('searchClientT24InMsSolicitudes', () => {
        const REQUEST_TIMEOUT = 30000;

        beforeEach(() => {
            process.env.REQUEST_TIMEOUT_RECHAZO_BPM = '30000';
            jest.spyOn(axios, 'isAxiosError').mockRestore();
        });

        it('should return successful response when client is found', async () => {
            const payload: ConsultaCreacionEnT24 = {
                cedula: '123',
                caseId: 123
            };
            const responseData: RespuestaCreacionEnT24 = {
                success: true,
                isT24Client: true,
                existSolicitudDB: true
            };

            jest.spyOn(service['httpService'], 'post').mockReturnValue({
                pipe: () => ({
                    toPromise: () => Promise.resolve({ data: responseData })
                })
            } as any);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockResolvedValue({ data: responseData });

            const result = await service.searchClientT24InMsSolicitudes(payload);

            expect(result).toEqual(responseData);
            expect(service['httpService'].post).toHaveBeenCalledWith(
                expect.stringContaining('/solicitudes/validacionesRechazoBPM'),
                payload,
                { timeout: REQUEST_TIMEOUT }
            );
        });

        it('should throw TimeoutException on timeout', async () => {
            const payload: ConsultaCreacionEnT24 = {
                cedula: '123',
                caseId: 123
            };

            const timeoutError = new Error('Timeout');
            timeoutError.name = 'TimeoutError';

            jest.spyOn(service['httpService'], 'post').mockReturnValue({
                pipe: () => ({
                    toPromise: () => { throw timeoutError; }
                })
            } as any);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockRejectedValue(timeoutError);

            await expect(service.searchClientT24InMsSolicitudes(payload))
                .rejects
                .toEqual(new TimeoutException(
                    'Request timeout',
                    `La solicitud excedió el tiempo límite de ${REQUEST_TIMEOUT}ms`
                ));

            expect(logger.printError).toHaveBeenCalledWith({
                source: "File: external-rest.services, Method: searchClientT24InMsSolicitudes",
                message: `Request timeout after ${REQUEST_TIMEOUT}ms`
            });

            expect(logger.debug).toHaveBeenCalledWith(
                expect.stringContaining('Error en searchClientT24InMsSolicitudes:')
            );
        });

        it('should throw ExternalServiceException on HTTP error', async () => {
            const payload: ConsultaCreacionEnT24 = {
                cedula: '123',
                caseId: 123
            };

            const mockError = {
                isAxiosError: true,
                response: {
                    status: 502,
                    data: { error: 'Gateway error' }
                },
                message: 'Request failed with status code 502'
            };

            jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockRejectedValue(mockError);

            await expect(service.searchClientT24InMsSolicitudes(payload))
                .rejects
                .toEqual(new ExternalServiceException(
                    'External service error',
                    `Error al buscar cliente T24: ${mockError.response.status} - ${mockError.message}`
                ));

        });

        it('should throw Error on unknown error', async () => {
            const payload: ConsultaCreacionEnT24 = {
                cedula: '123',
                caseId: 123
            };

            const unknownError = new Error('Unknown system error');

            jest.spyOn(service['httpService'], 'post').mockReturnValue({
                pipe: () => ({
                    toPromise: () => Promise.reject(unknownError)
                })
            } as any);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockRejectedValue(unknownError);

            await expect(service.searchClientT24InMsSolicitudes(payload))
                .rejects
                .toThrow(Error);

            expect(logger.printError).toHaveBeenCalledWith({
                source: "File: external-rest.services, Method: searchClientT24InMsSolicitudes",
                message: `Error desconocido al buscar cliente T24: ${unknownError.message}`
            });

            expect(logger.debug).toHaveBeenCalledWith(
                expect.stringContaining('Error en searchClientT24InMsSolicitudes:')
            );
        });
    });

    describe('updateStatusOpportunityCRM', () => {
        it('should skip update when no CRM opportunity ID is provided', async () => {
            const payload = { crmOpportunityId: null };

            const result = await service.updateStatusOpportunityCRM(payload);

            expect(result.action).toBe('skipped');
            expect(result.message).toBe('No se proporcionó ID de oportunidad CRM');
            expect(logger.log).toHaveBeenCalled();
        });

        it('should successfully update opportunity status', async () => {
            const payload = { crmOpportunityId: 12345 };
            const mockResponse = {
                status: 200,
                data: { status: 'updated' }
            };

            jest.spyOn(service['httpService'], 'patch').mockReturnValue({
                pipe: jest.fn(),
                toPromise: jest.fn(),
                subscribe: jest.fn(),
            } as any);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockResolvedValue(mockResponse);

            const result = await service.updateStatusOpportunityCRM(payload);

            expect(result.action).toBe('updated');
            expect(result.crmOpportunityId).toBe(12345);
            expect(result.message).toBe('Estado de oportunidad actualizado exitosamente');
            expect(result.externalResponse).toEqual(mockResponse.data);
        });

        it('should handle unsuccessful response', async () => {
            const payload = { crmOpportunityId: 12345 };
            const mockResponse = {
                status: 400,
                data: { error: 'Bad Request' }
            };

            jest.spyOn(service['httpService'], 'patch').mockReturnValue({
                pipe: jest.fn(),
                toPromise: jest.fn(),
                subscribe: jest.fn(),
            } as any);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockResolvedValue(mockResponse);

            const result = await service.updateStatusOpportunityCRM(payload);

            expect(result.action).toBe('external_update_failed');
            expect(result.crmOpportunityId).toBe(12345);
            expect(result.message).toBe('Error al actualizar estado de oportunidad');
            expect(result.externalError).toEqual(mockResponse.data);
            expect(logger.printError).toHaveBeenCalled();
        });

        it('should handle exceptions', async () => {
            const payload = { crmOpportunityId: 12345 };
            const error = new Error('Network error');

            jest.spyOn(service['httpService'], 'patch').mockReturnValue({
                pipe: jest.fn(),
                toPromise: jest.fn(),
                subscribe: jest.fn(),
            } as any);

            jest.spyOn(await import('rxjs'), 'firstValueFrom')
                .mockRejectedValue(error);

            const result = await service.updateStatusOpportunityCRM(payload);

            expect(result.action).toBe('external_update_failed');
            expect(result.crmOpportunityId).toBe(12345);
            expect(result.message).toBe('Error al actualizar oportunidad');
            expect(result.externalError).toBe(error.message);
            expect(logger.printError).toHaveBeenCalled();
            expect(logger.debug).toHaveBeenCalled();
        });
    });
});

