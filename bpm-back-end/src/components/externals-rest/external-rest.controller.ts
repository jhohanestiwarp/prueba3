import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Controller, HttpStatus, RequestTimeoutException, BadGatewayException, InternalServerErrorException } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { Response } from 'express';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import { UserInformation } from "./dto/affiliate-user.dto";
import { ConsultaCreacionEnT24 } from "./dto/consulta-creacion-en-t24.dto";
import { CuentaAhorrosVivasParametersDto } from "./dto/cuenta-ahorros-vivas-parameters.dto";
import { DatosContactoParametersDto } from "./dto/datos-contacto-parameters.dto";
import { DatosProductoParametersDto } from "./dto/datos-producto-parameters.dto";
import { EmbozadoBodyDto } from "./dto/embozado-body.dto";
import { EstatusSolicitud } from "./dto/estado-solicitud.dto";
import { PreevaluadosParametersDto } from "./dto/preevaluados-parameters.dto";
import { ProspectoParametersDto } from "./dto/prospecto-parameters.dto";
import { RespuestaMsTarjetasDto } from "./dto/respuesta-ms-tarjetas.dto";
import { ExternalRestService } from "./external-rest.service";
import { UpdateOpportunityRequestDto } from "./dto/update-opportunity-request.dto";
import { TimeoutException, ExternalServiceException } from "../../modules/common/exceptions/custom.exceptions";



const INFO = "info";
const WARN = "warn";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const WORKFLOW_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";

@Controller()
export class ExternalRestController {

    constructor(

        private readonly logger: Logger,
        private readonly externalRestService: ExternalRestService
    ) {
        this.logger.setDetails({
            controllerName: "ExternalRest",
            description: "ExternalRest Controller"
        });
    }

    public async consultaEmbozado(payload: EmbozadoBodyDto, res: Response) {
        try {
            const result = await this.externalRestService.emitirCreacionTarjeta(payload);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async consultaOfertasRiesgo(payload: PreevaluadosParametersDto, res: Response) {
        try {
            const accessToken = res.req.headers.Authorization;
            const result = await this.externalRestService.consultaOfertasRiesgo(payload, accessToken);

            if (result.status === 'external_post_failed') {
                return res.status(HttpStatus.FAILED_DEPENDENCY).json(result).send();
            }
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            this.logger.printError({
                source: "File: external-rest.controller.ts, Method: consultaOfertasRiesgo",
                message: error.message
            })
            return res.status(HttpStatus.BAD_REQUEST).json({
                message: STANDARD_ERROR_MESSAGE,
                error: error.message
            }).send();
        }
    }

    public async consultaCuentasAhorroVivas(
        parameters: CuentaAhorrosVivasParametersDto,
        res: Response) {
        try {
            const accessToken = res.req.headers.Authorization;
            const result : Promise<any> = await this.externalRestService.consultaCuentasAhorroVivas(parameters, accessToken);
            
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async consultaDatosContacto(parameters: DatosContactoParametersDto, res: Response) {
        try {
            const result : Promise<any> = await this.externalRestService.consultaDatosContacto(parameters);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async affiliateUser(payload: UserInformation, res: Response){
        try {
            const result : Promise<any> = await this.externalRestService.affiliateUser(payload);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        } 
    }

    public async consultaDatosProducto(parameters: DatosProductoParametersDto, res: Response) {
        try {
            const result : Promise<any> = await this.externalRestService.consultaDatosProducto(parameters);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async consultaProspecto(parameters: ProspectoParametersDto, res: Response) {
        try {
            const result : Promise<any> = await this.externalRestService.consultaProspecto(parameters);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    @MessagePattern("MS_TARJETAS_CREAR_TARJETA_RESPONSE")
    async respuestaMsTarjetas(@Payload() payload:
        EventManagerMessage,
    ) {
        this.logger.log((model) =>
            model.Event("MS_TARJETAS_CREAR_TARJETA_RESPONSE").Message(JSON.stringify(payload))
        );
        this.externalRestService.respuestaMsTarjetas(payload);
    }

    public async searchClientT24InMsSolicitudes(payload: ConsultaCreacionEnT24, res: Response) {
        try {
            const result = await this.externalRestService.searchClientT24InMsSolicitudes(payload);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            this.logger.printError({
                source: "File: external-rest.controller.ts, Method: searchClientT24InMsSolicitudes",
                message: error.message
            });

            // Handle specific exceptions
            if (error instanceof TimeoutException) {
                return res.status(HttpStatus.REQUEST_TIMEOUT)
                    .json(error.getResponse())
                    .send();
            }

            if (error instanceof ExternalServiceException) {
                return res.status(HttpStatus.BAD_GATEWAY)
                    .json(error.getResponse())
                    .send();
            }

            // For unhandled exceptions, let the global filter handle it
            throw error;
        }
    }

    public async emitirEstadoSolicitud(payload: EstatusSolicitud, res: Response) {
        try {
            await this.externalRestService.emitirEstadoSolicitud(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

}