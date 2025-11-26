import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import axios, { AxiosRequestConfig } from "axios";
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../modules/auth/services/auth.service';
import { BonitaService } from '../../modules/common/bonita/service/bonita.service';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { UserInformation } from './dto/affiliate-user.dto';
import { ConsultaCreacionEnT24 } from './dto/consulta-creacion-en-t24.dto';
import { CuentaAhorrosVivasParametersDto } from './dto/cuenta-ahorros-vivas-parameters.dto';
import { DatosContactoParametersDto } from './dto/datos-contacto-parameters.dto';
import { DatosProductoParametersDto } from './dto/datos-producto-parameters.dto';
import { EmbozadoBodyDto } from './dto/embozado-body.dto';
import { EstatusSolicitud } from './dto/estado-solicitud.dto';
import { PreevaluadosParametersDto } from './dto/preevaluados-parameters.dto';
import { ProspectoParametersDto } from './dto/prospecto-parameters.dto';
import { RespuestaCreacionEnT24 } from './dto/respuesta-creacion-en-t24.dto';
import { events } from './external-rest.events';
import { UpdateOpportunityRequestDto } from './dto/update-opportunity-request.dto';
import { UpdateOpportunityResponseDto } from './dto/update-opportunity-response.dto';
import { timeout } from 'rxjs/operators';

import { TimeoutException, ExternalServiceException } from "../../modules/common/exceptions/custom.exceptions";
import { PreevaluadoPostResponseDto } from './dto/preevaluados-post-response.dto';


@Injectable()
export class ExternalRestService {
    constructor(
        private readonly rabbit: RabbitService,
        private readonly logger: Logger,
        private readonly auth: AuthService,
        private readonly bonitaService: BonitaService,
        private readonly httpService: HttpService
    ) {

    }


    //METODOS WEB bonita
    public async consultaEmbozado(data: EmbozadoBodyDto): Promise<any> {
        try {

            const configPost: AxiosRequestConfig = {
                maxBodyLength: Infinity
            }

            return axios
                .post<any>(process.env.MS_EMBOZADO_URL + '/tarjetas', data, configPost)
                .then((response) => {
                    return response.data;
                })

                .catch((error) => {
                    this.logger.printError({
                        source:
                            "File: external-rest.service, Method: consultaEmbozadoRestApi",
                        message: error,
                    });
                    return { error };

                });
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: consultaEmbozado", message: error.message });
            return { error };
        }
    }

    /**
     * Obtiene las ofertas de riesgo para una oportunidad específica
     * @param parameters Parámetros de la consulta, incluyendo el documento y productos
     * @returns Respuesta con el resultado de la consulta
     * @throws Error si ocurre un problema al realizar la consulta
     */
    public async consultaOfertasRiesgo(
        parameters: PreevaluadosParametersDto,
        accessToken: any
    ): Promise<PreevaluadoPostResponseDto> {
        try {
            const url = `${process.env.MS_RIESGOS_URL}/riesgo/ofertasriesgo`;
            const headers = {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            };

            const response = await firstValueFrom(
                this.httpService.request({
                    method: 'POST',
                    url,
                    headers,
                    data: parameters,
                    validateStatus: () => true,
                })
            );

            if (response.status >= 200 && response.status < 300) {
                this.logger.debug(`Datos de respuesta: ${JSON.stringify(response.data)}`);
                return new PreevaluadoPostResponseDto({
                    status: 'success',
                    message: 'Offer obtained successfully',
                    data: response.data,
                });
            }

            return new PreevaluadoPostResponseDto({
                status: 'external_post_failed',
                message: response.data?.message || 'Error from Risk service',
                error: response.data,
            });

        } catch (error) {
            this.logger.printError({
                source: "File: external-rest.service, Method: consultaOfertasRiesgo",
                message: error?.message || error,
            });

            this.logger.debug(`Error al obtener la oferta de Riesgo: ${error.stack}`);

            return new PreevaluadoPostResponseDto({
                status: 'external_post_failed',
                message: 'Unexpected error querying the Risk endpoint',
                error: error?.message || error,
            });
        }
    }
    
    //METODOS WEB bonita
    //@UseInterceptors(ResponseDecryptInterceptor)
    public async consultaCuentasAhorroVivas(parameters: CuentaAhorrosVivasParametersDto, accessToken): Promise<any> {
        try {

            const url = `${process.env.MS_CUENTAS_AHORRO}/saving-AC/get-saving-account-information`;

            parameters = await this.auth.encryptMessage(parameters)

            let requestObject = this.getRequestObject(parameters, url, accessToken);
            return axios
                .request(requestObject)
                .then(async (response) => {

                    response.data.data = await this.auth.decryptMessage(response.data.data);
                    return response.data;

                })

                .catch( (error) => {
                    if (error.response && error.response.status === 404) {
                        console.log("No se encontraron cuentas de ahorro asociadas")
                        return error.response.data;
                    } else {
                        this.logger.printError({
                            source:
                                "File: external-rest.service, Method: consultaCuentaAhorroVivasRestApi",
                            message: error,
                        });
                        return error.response.data;
                    }
                        
                });

        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: consultaCuentaAhorroVivas", message: error.message });
        }
    }

    private getRequestObject(parameters: CuentaAhorrosVivasParametersDto, url: string, accessToken: any) {
        let data = JSON.stringify({
            data: parameters
        });

        let config = {
            method: "get",
            maxBodyLength: Infinity,
            url: url,
            headers: {
                "Content-Type": "application/json",
                Authorization: `${accessToken}`,
            },
            data: data,
        };
        console.log("config: ", config)
        return config;
    }

    //METODOS WEB bonita
    public async consultaDatosContacto(parameters: DatosContactoParametersDto): Promise<any> {
        try {

            return axios
                .get<any>(process.env.MS_DATOS_CONTACTO + `/${parameters.documentNumber}/getUser`)
                .then((response) => {
                    return response.data;
                })

                .catch((error) => {
                    if (error.response && error.response.status === 404) {
                        return error.response.data;
                    }
                    this.logger.printError({
                        source:
                            "File: external-rest.service, Method: consultaDatosContactoRestApi",
                        message: error,
                    });

                    return error;
                });
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: consultaDatosContacto", message: error.message });
        }
    }

    //METODOS WEB bonita
    public async emitirEstadoSolicitud(payload: EstatusSolicitud) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.emitirEstadoSolicitud);
            return { message: "message received !", say: payload };
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: emitirEstadoSolicitud", message: error.message });
        }
    }

    public async affiliateUser(data: UserInformation) {
        try {
            const configPost: AxiosRequestConfig = {
                maxBodyLength: Infinity
            }
            return axios
                .post<any>(process.env.MS_AUTHENTICATION_URL + process.env.TEMP_USER_ENDPOINT, data, configPost)
                .then((response) => {
                    return response.data;
                })
                .catch((error) => {
                    this.logger.printError({
                        source:
                            "File: external-rest.service, Method: affiliateUserMethod",
                        message: error,
                    });
                    return error;

                });
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: affiliateUser", message: error.message });
        }
    }

    //METODOS WEB bonita
    public async consultaDatosProducto(parameters: DatosProductoParametersDto): Promise<any> {
        try {

            return axios
                .get<any>(process.env.MS_EMBOZADO_URL + `/tarjetas/datosproducto`,
                    {
                        params: { caseId: parameters.caseId }
                    })
                .then((response) => {
                    return response.data;
                })

                .catch((error) => {
                    this.logger.printError({
                        source:
                            "File: external-rest.service, Method: consultaDatosProductoRestApi",
                        message: error,
                    });
                    console.log("Error producto: ", error.response)
                    return error;
                });
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: consultaDatosProducto", message: error.message });
        }
    }

    //METODOS WEB bonita
    public async consultaProspecto(parameters: ProspectoParametersDto) : Promise<any> {
        try {

            return axios
                .get<any>(process.env.MS_RIESGOS_URL + `/prospecto/${parameters.cedula}`)
                .then((response) => {
                    return response.data;
                })

                .catch((error) => {
                    this.logger.printError({
                        source:
                            "File: external-rest.service, Method: consultaProspectoRestApi",
                        message: error,
                    });

                    return error;
                });
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: consultaProspecto", message: error.message });
        }
    }

    public async emitirCreacionTarjeta(payload: EmbozadoBodyDto) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.creacionTarjeta);
            return { message: "message received !", say: payload };
        } catch (error) {
            this.logger.printError({ source: "File: external-rest.services, Method: emitirCreacionTarjeta", message: error.message });
        }
    }
    
    // utilidades
    private async emitEventSuccess(payload: any, eventName: string) {
        await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance({ ...payload })
                .Action(eventName)
                .Send( payload )
        );
    }

    public async respuestaMsTarjetas(payload: any) {
        try {
            const login = await this.bonitaService.loginBonita(payload.token);

            payload.headers.messageName = "GE_RespuestaTarjetas";
            let respuestaTarjetas = false;
            let respuestaMlv = false;
            let estatusSolicitud = '';
            let estatusSolicitudMlv = '';
            payload.data = payload.data || {};

            if (payload.data.tarjeta) {
                respuestaTarjetas = payload.data.tarjeta.success;
                estatusSolicitud = payload.data.tarjeta.estatusSolicitud;
                payload.data.tarjeta.respuestaVisionPlus = "";
            }
            
            if (payload.data.mlv) {
                respuestaMlv = payload.data.mlv.success;
                estatusSolicitudMlv = payload.data.mlv.estatusSolicitud;
                payload.data.mlv.respuestaVisionPlus = "";
            }

            if (payload.data.error) {
                respuestaTarjetas = payload.data.error.success;
                estatusSolicitud = payload.data.error.data.estatusSolicitud;
            }

            let data = {
                "RespuestaTarjetas": {
                    "value": respuestaTarjetas,
                    "type": "java.lang.Boolean"
                },
                "RespuestaMlv": {
                    "value": respuestaMlv,
                    "type": "java.lang.Boolean"
                },
                "EstatusSolicitud": {
                    "value": estatusSolicitud,
                    "type": "java.lang.String"
                },
                "EstatusSolicitudMlv": {
                    "value": estatusSolicitudMlv,
                    "type": "java.lang.String"
                }
            }

            this.bonitaService.sendMessage(login, payload.headers, data)

        } catch(error) {
            this.logger.printError({ source: "File: external-rest.services, Method: respuestaMsTarjetas", message: error.message });
        }
    }

    
    /**
     * Busca información del cliente T24 en el servicio MS Solicitudes
     * @param payload - Datos de consulta del cliente
     * @returns Promise con la respuesta de validación
     */
    public async searchClientT24InMsSolicitudes(payload: ConsultaCreacionEnT24): Promise<RespuestaCreacionEnT24> {
        const REQUEST_TIMEOUT = Number(process.env.REQUEST_TIMEOUT_RECHAZO_BPM) || 30000; // default 30 seconds

        try {

            // Realizar la petición HTTP
            const { data } = await firstValueFrom(
                this.httpService.post<RespuestaCreacionEnT24>(
                    `${process.env.MS_SOLICITUDES_URL}/solicitudes/validacionesRechazoBPM`,
                    payload,
                    { timeout: REQUEST_TIMEOUT }
                ).pipe(
                    timeout(REQUEST_TIMEOUT)
                )
            );

            // Retornar respuesta exitosa
            return new RespuestaCreacionEnT24({
                success: data.success,
                isT24Client: data.isT24Client,
                existSolicitudDB: data.existSolicitudDB,
            });

        } catch (error: unknown) {
            this.logger.debug(`Error en searchClientT24InMsSolicitudes: ${error instanceof Error ? error.stack : 'No error stack'}`);

            // Manejar error timeout 
            if (error instanceof Error && error.name === 'TimeoutError') {
                this.logger.printError({
                    source: "File: external-rest.services, Method: searchClientT24InMsSolicitudes",
                    message: `Request timeout after ${REQUEST_TIMEOUT}ms`
                });

                throw new TimeoutException(
                    'Request timeout',
                    `La solicitud excedió el tiempo límite de ${REQUEST_TIMEOUT}ms`
                );
            }

            // Manejar errores Axios HTTP
            if (axios.isAxiosError(error)) {
                this.logger.printError({
                    source: "File: external-rest.services, Method: searchClientT24InMsSolicitudes",
                    message: `Error al buscar cliente T24: ${error.response?.status} - ${error.message}`,
                });

                throw new ExternalServiceException(
                    'External service error',
                    `Error al buscar cliente T24: ${error.response?.status} - ${error.message}`
                );
            }

            // Manejar errores desconocidos
            this.logger.printError({
                source: "File: external-rest.services, Method: searchClientT24InMsSolicitudes",
                message: `Error desconocido al buscar cliente T24: ${error instanceof Error ? error.message : 'Unknown error type'}`,
            });

            throw error;
        }
    }

    /**
     * Actualiza el estado de una oportunidad en el CRM
     * @param payload Objeto con la información de la oportunidad a actualizar
     * @returns Respuesta con el resultado de la actualización
     */
    public async updateStatusOpportunityCRM(payload: UpdateOpportunityRequestDto): Promise<UpdateOpportunityResponseDto> {
        if (!payload.crmOpportunityId) {
            this.logger.log("No se proporcionó ID de oportunidad CRM, omitiendo actualización.");
            return new UpdateOpportunityResponseDto({
                action: 'skipped',
                message: 'No se proporcionó ID de oportunidad CRM',
            });
        }
        
        try {
            const response = await firstValueFrom(
                this.httpService.patch(
                    `${process.env.MS_RIESGOS_URL}/crm/opportunities/update-state/${payload.crmOpportunityId}`
                )
            );

            // Se valida si la respuesta es exitosa
            if (response.status !== 302 && response.status !== 200) {
                this.logger.printError({
                    source: "File: external-rest.services, Method: updateStatusOportunityCRM",
                    message: `Error al actualizar estado de oportunidad, código de estado recibido: ${response.status}`
                });

                this.logger.debug(`Datos de respuesta: ${JSON.stringify(response.data)}`);

                return new UpdateOpportunityResponseDto({
                    action: 'external_update_failed',
                    message: 'Error al actualizar estado de oportunidad',
                    crmOpportunityId: payload.crmOpportunityId,
                    externalError: response.data || 'No response data'
                });
            }

            this.logger.log("Estado de oportunidad actualizado exitosamente");
            
            // Se retorna la respuesta exitosa
            return new UpdateOpportunityResponseDto({
                action: 'updated',
                message: 'Estado de oportunidad actualizado exitosamente',
                crmOpportunityId: payload.crmOpportunityId,
                externalResponse: response.data
            });

        } catch (error) {
            this.logger.printError({
                source: "File: external-rest.services, Method: updateStatusOportunity",
                message: error.message
            });
            
            this.logger.debug(`Error al actualizar estado de oportunidad: ${error.stack}`);
            
            // Se retorna la respuesta de error
            return new UpdateOpportunityResponseDto({
                action: 'external_update_failed',
                message: 'Error al actualizar oportunidad',
                crmOpportunityId: payload.crmOpportunityId,
                externalError: error.message
            });
        }
    }

}