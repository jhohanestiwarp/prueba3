import { Body, Controller, Get, Param, Post, Res } from "@nestjs/common/decorators";
import { Response } from 'express';
import { UserInformation } from "./dto/affiliate-user.dto";
import { ConsultaCreacionEnT24 } from "./dto/consulta-creacion-en-t24.dto";
import { CuentaAhorrosVivasParametersDto } from "./dto/cuenta-ahorros-vivas-parameters.dto";
import { DatosContactoParametersDto } from "./dto/datos-contacto-parameters.dto";
import { DatosProductoParametersDto } from "./dto/datos-producto-parameters.dto";
import { EmbozadoBodyDto } from "./dto/embozado-body.dto";
import { EstatusSolicitud } from "./dto/estado-solicitud.dto";
import { PreevaluadosParametersDto } from "./dto/preevaluados-parameters.dto";
import { ProspectoParametersDto } from "./dto/prospecto-parameters.dto";
import { ExternalRestController } from "./external-rest.controller";
import { UpdateOpportunityRequestDto } from "./dto/update-opportunity-request.dto";

@Controller('/api/v1/ExternalAPIs')
export class routerExternalRest {


    constructor(
        private externalRestController: ExternalRestController
    ) {
    }


    @Post('/ConsultaEmbozado/')
    async consultaEmbozado(@Res() res: Response, @Body() data: EmbozadoBodyDto) {
        const result = await this.externalRestController.consultaEmbozado(data, res)
        return result;
    }

    @Post('/ConsultaOfertasRiesgo')
    async consultaOfertasRiesgo(
        @Res() res: Response,
        @Body() data: PreevaluadosParametersDto
    ) {
        const result = await this.externalRestController.consultaOfertasRiesgo(data, res);
        return result;
    }

    @Get('/ConsultaCuentasAhorroVivas/:customerId')
    async consultaCuentasAhorroVivas(
        @Res() res: Response,
        @Param() queryParams: CuentaAhorrosVivasParametersDto
    ) {
        const result = await this.externalRestController.consultaCuentasAhorroVivas(queryParams, res);
        return result;
    }

    @Get('/ConsultaDatosContacto/:documentNumber')
    async consultaDatosContacto(
        @Res() res: Response,
        @Param() queryParams: DatosContactoParametersDto
        
    ) {
        const result = await this.externalRestController.consultaDatosContacto(queryParams, res);
        return result;
    }

    @Post('/AffiliateUser')
    async createUser ( @Res() res: Response, @Body() data: UserInformation) {
        const result = await this.externalRestController.affiliateUser(data, res)
        return result;
    }

    @Get('/ConsultaDatosProducto/:caseId')
    async consultaDatosProducto(
        @Res() res: Response,
        @Param() queryParams: DatosProductoParametersDto
        
    ) {
        const result = await this.externalRestController.consultaDatosProducto(queryParams, res);
        return result;
    }

    @Get('/ConsultaProspecto/:cedula')
    async consultaProspecto(
        @Res() res: Response,
        @Param() queryParams: ProspectoParametersDto
        
    ) {
        const result = await this.externalRestController.consultaProspecto(queryParams, res);
        return result;
    }
    

    @Post('/ConsultaSolicitudesClienteT24')
    async searchClientT24InMsSolicitudes ( @Res() res: Response, @Body() data: ConsultaCreacionEnT24) {
        const result = await this.externalRestController.searchClientT24InMsSolicitudes(data, res)
        return result;
    }

    @Post('/EmitirEstadoSolicitud')
    async emitirEstadoSolicitud ( @Res() res: Response, @Body() data: EstatusSolicitud) {
        const result = await this.externalRestController.emitirEstadoSolicitud(data, res)
        return result;
    }
    
}