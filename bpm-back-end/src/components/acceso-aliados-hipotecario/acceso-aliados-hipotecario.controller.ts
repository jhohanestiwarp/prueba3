import { EventManagerMessage } from "@apap/event-decorator-companion";
import { HttpStatus, Controller } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { Response } from 'express';
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import { events } from './acceso-aliados-hipotecario.events';
import { AccesoAliadosHipotecarioService } from "./acceso-aliados-hipotecario.service";
import { IniciarAAHDto } from "./dto/IniciarAAHDto"
import { AccesoAliadosHipotecario } from "./dto/AccesoAliadosHipotecarioDto";

const INFO = "info";
const WARN = "warn";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const ACCESO_ALIADOS_HIPOTECARIO_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";

@Controller('acceso-aliados-hipotecario')
export class AccesoAliadosHipotecarioController {
    constructor(

        private readonly logger: Logger,
        private readonly accesoAliadosHipotecarioService: AccesoAliadosHipotecarioService,
        private readonly bonitaMessageService: BonitaMessageService,
    ) {
        this.logger.setDetails({
            controllerName: "Acceso Aliados Hipotecario",
            description: "Acceso Aliados Hipotecario controller",
        });
    }

    // instanciacion del proceso Acceso Aliados Hipotecario
    @MessagePattern("SISTEMA_BPM_INICIAR_ACCESO_ALIADOS_HIPOTECARIO")
    async getIniciarWorkflow(@Payload() payload:
        EventManagerMessage,
    ) {
        this.logger.log((model) => model.Event(events.toRecive.iniciarAAH).Message(MESSAGE_RECEIVED));
        await this.startProcess(payload);
    }
    
    public async startProcess(payload: any) {
        console.log(INFO, `Mensaje recibido en ${events.toRecive.iniciarAAH}: ` + JSON.stringify(payload));
        let accesoAliadosHipotecario: AccesoAliadosHipotecario = new AccesoAliadosHipotecario();
        let resultadoInicioAAH: MessageResult = { succeded: false, message: "", data: {} };
        const ACCESO_ALIADOS_HIPOTECARIO_INSTANCE_FAILED_MESSAGE_ERROR = `Error al validar el token en Mensaje ${events.toEmit.resultadoIniciarAAH}`;

        try {
            if (payload.tokenIsValid) {
                accesoAliadosHipotecario = payload.data;
               
                const result = await this.accesoAliadosHipotecarioService.startProcessAAH(accesoAliadosHipotecario, payload);
                resultadoInicioAAH = this.validateResultInstanciation(result, resultadoInicioAAH);
                this.accesoAliadosHipotecarioService.emitirResultado(events.toEmit.resultadoIniciarAAH, payload.headers, resultadoInicioAAH);
            } else {
                this.logger.warn(ACCESO_ALIADOS_HIPOTECARIO_INSTANCE_FAILED_MESSAGE_ERROR);
                this.setErrorResult(ACCESO_ALIADOS_HIPOTECARIO_INSTANCE_FAILED_MESSAGE_ERROR, resultadoInicioAAH);
                this.accesoAliadosHipotecarioService.emitirResultado(events.toEmit.resultadoIniciarAAH, payload.headers, resultadoInicioAAH);
            }
        } catch (error) {
            this.logger.printError({ source: "File: acceso-aliados-hipotecario.controller, Method: startProcessAccesoAliadosHipotecario", message: error.message });
            resultadoInicioAAH = this.setErrorResult(error, resultadoInicioAAH);
            this.accesoAliadosHipotecarioService.emitirResultado(events.toEmit.resultadoIniciarAAH, payload.headers, resultadoInicioAAH);
        }
    } 
    
    private validateResultInstanciation(result: any, resultadoInicioAAH: MessageResult): MessageResult {
        if (result.isNew === false || result.caseId === 0 ) {
            resultadoInicioAAH.succeded = false;
            resultadoInicioAAH.message = result.isNew ? STANDARD_ERROR_MESSAGE:"Cliente posee proceso en curso.";
            resultadoInicioAAH.data = result;
        } else {
            resultadoInicioAAH.succeded = true;
            resultadoInicioAAH.message = ACCESO_ALIADOS_HIPOTECARIO_PROCESS_INSTANCE_SUCCESS;
            resultadoInicioAAH.data = result;
        }
        return resultadoInicioAAH;
    }

    private setErrorResult(error: any, resultadoInicioAAH: MessageResult): MessageResult {
        resultadoInicioAAH.succeded = false;
        resultadoInicioAAH.message = STANDARD_ERROR_MESSAGE;
        resultadoInicioAAH.data = error;

        return resultadoInicioAAH;
    }

    public async emitirResultadoListaInternas(payload: any, res: Response) {
        try {
            await this.accesoAliadosHipotecarioService.emitirResultadoListaInternas(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async emitirResultadoListaExternas(payload: any, res: Response) {
        try {
            await this.accesoAliadosHipotecarioService.emitirResultadoListaExternas(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }
    public async emitirResultadoActividadJudicial(payload: any, res: Response) {
        try {
            await this.accesoAliadosHipotecarioService.emitirResultadoActividadJudicial(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }
    
    public async emitirResultadoConsultas(payload: any, res: Response) {
        try {
            await this.accesoAliadosHipotecarioService.emitirResultadoConsultas(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }   

}
