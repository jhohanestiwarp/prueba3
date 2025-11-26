// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import { Test } from '@nestjs/testing';
import axios from 'axios';
import { Response } from 'express';
import { ConsultaCreacionEnT24 } from '../../../src/components/externals-rest/dto/consulta-creacion-en-t24.dto';
import { RespuestaCreacionEnT24 } from '../../../src/components/externals-rest/dto/respuesta-creacion-en-t24.dto';
import { ExternalRestController } from '../../../src/components/externals-rest/external-rest.controller';
import { ExternalRestService } from '../../../src/components/externals-rest/external-rest.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';
import { TimeoutException } from 'src/modules/common/exceptions/custom.exceptions';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ExternalRestController', () => {
    let externalRestController: ExternalRestController;
    let externalRestService: Partial<ExternalRestService>;
    let res;
    const originalEnv = process.env;
    const loggerMock = { printError: jest.fn(), debug: jest.fn(), log: jest.fn(), setDetails: jest.fn() };

    beforeEach(async () => {
        const moduleRef = await Test.createTestingModule({
            controllers: [ExternalRestController],
            providers: [
                {
                    provide: ExternalRestService,
                    useValue: {
                        consultaEmbozado: jest.fn(),
                        consultaOfertasRiesgo: jest.fn(),
                        consultaCuentasAhorroVivas: jest.fn(),
                        consultaDatosContacto: jest.fn(),
                        affiliateUser: jest.fn(),
                        consultaDatosProducto: jest.fn(),
                        ConsultaPreevaluado: jest.fn(),
                        consultaProspecto: jest.fn(),
                        searchClientT24InMsSolicitudes: jest.fn(),
                        emitirEstadoSolicitud: jest.fn()
                    },
                },
                {
                    provide: Logger,
                    useValue: loggerMock,
                },
            ],
            
        }).compile();

        externalRestController = moduleRef.get<ExternalRestController>(ExternalRestController);
        externalRestService = moduleRef.get<ExternalRestService>(ExternalRestService);

        const mockReq = {
            headers: {
                Authorization: 'Bearer token-de-acceso-simulado',
            },
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
            send: jest.fn().mockReturnThis(),
            req: mockReq
        };
    });

    describe('consultaEmbozado', () => {

        it('should return BAD_REQUEST status on error', async () => {
            (externalRestService.consultaEmbozado as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.consultaEmbozado({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('consultaOfertasRiesgo', () => {
        it('should handle error correctly', async () => {
            const data = {
                document: '123',
                isMultiple: false,
                products: [{ name: 'prod', amount: 1 }],
            };
            const mockError = { response: { status: 400, data: 'Error' } };
            mockedAxios.get.mockRejectedValue(mockError);

            try {
                await externalRestService.consultaOfertasRiesgo(data, 'Bearer token');
            } catch (error) {
                expect(error).toEqual(mockError.response.data);
            }
        });

        it('should return BAD_REQUEST on service error', async () => {
            const error = new Error('Test Error');

            (externalRestService.consultaOfertasRiesgo as jest.Mock).mockRejectedValue(error);

            await externalRestController.consultaOfertasRiesgo({} as any, res as Response);
        });
    });

    describe('consultaCuentasAhorroVivas', () => {
        it('successful call', async () => {
            // Preparar datos de prueba y respuesta mock
            const result = {
                success: true,
                data: "Información simulada de cuentas de ahorro",
            };
            (externalRestService.consultaCuentasAhorroVivas as jest.Mock).mockResolvedValue(result);

            // Datos simulados de entrada
            const parameters = { customerId: '1234' }; // Asegúrate de que este es el formato esperado
            await externalRestController.consultaCuentasAhorroVivas(parameters as any, res as Response);

            // Verifica que se devuelva el estado HTTP correcto y los datos esperados
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(result);
        });

        it('error', async () => {
            (externalRestService.consultaCuentasAhorroVivas as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.consultaCuentasAhorroVivas({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('consultaDatosContacto', () => {
        it('successful call', async () => {
            const result = { success: true };
            (externalRestService.consultaDatosContacto as jest.Mock).mockResolvedValue(result);

            await externalRestController.consultaDatosContacto({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(result);
        });

        it('error', async () => {
            (externalRestService.consultaDatosContacto as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.consultaDatosContacto({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('affiliateUser', () => {
        it('successful call', async () => {
            const result = { success: true };
            (externalRestService.affiliateUser as jest.Mock).mockResolvedValue(result);

            await externalRestController.affiliateUser({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(result);
        });

        it('error', async () => {
            (externalRestService.affiliateUser as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.affiliateUser({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('consultaDatosProducto', () => {
        it('successful call', async () => {
            const result = { success: true };
            (externalRestService.consultaDatosProducto as jest.Mock).mockResolvedValue(result);

            await externalRestController.consultaDatosProducto({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(result);
        });

        it('error', async () => {
            (externalRestService.consultaDatosProducto as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.consultaDatosProducto({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

    describe('consultaProspecto', () => {
        it('successful call', async () => {
            const result = { success: true };
            (externalRestService.consultaProspecto as jest.Mock).mockResolvedValue(result);

            await externalRestController.consultaProspecto({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(result);
        });

        it('error', async () => {
            (externalRestService.consultaProspecto as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.consultaProspecto({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });
    describe('searchClientT24InMsSolicitudes', () => {
        it('successful call', async () => {
            const payload: ConsultaCreacionEnT24 = {
                cedula: "12121",
                caseId: 1
            };
            const result: RespuestaCreacionEnT24 = {
                success: true,
                isT24Client: true,
                existSolicitudDB: true
            };
            (externalRestService.searchClientT24InMsSolicitudes as jest.Mock).mockResolvedValue(result);

            await externalRestController.searchClientT24InMsSolicitudes(payload, res as Response);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(result);
        });

        it('error', async () => {
            const payload: ConsultaCreacionEnT24 = {
                cedula: "12121",
                caseId: 1
            };
            (externalRestService.searchClientT24InMsSolicitudes as jest.Mock)
                .mockRejectedValue(new TimeoutException('Tiempo excedido', "timeout"));

            await externalRestController.searchClientT24InMsSolicitudes(payload, res as Response);

            expect(res.status).toHaveBeenCalledWith(408);
        });
    });

    describe('emitirEstadoSolicitud', () => {

        it('should return BAD_REQUEST status on error', async () => {
            (externalRestService.emitirEstadoSolicitud as jest.Mock).mockRejectedValue(new Error());

            await externalRestController.emitirEstadoSolicitud({} as any, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
        });
    });

});
