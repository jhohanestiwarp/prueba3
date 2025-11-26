import { EventManagerMessage } from "@apap/event-decorator-companion";
import { HttpStatus, Controller, Body, BadRequestException } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { Response } from 'express';
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import { events } from './aliados-hipotecario.events';
import { AliadosHipotecarioService } from "./aliados-hipotecario.service";
import { AliadosHipotecarioSimple } from "./dto/AliadosHipotecarioSimple.dto";
import { ValidacionAliadosHipotecarioPipe } from "./pipe/ValidacionAliadosHipotecario.pipe";
import { AliadosHipotecarioPrecalificar } from "./dto/AliadosHipotecarioPrecalificar.dto";
import { AutorizacionOtpDTO } from "./dto/AutorizacionOTP.dto";
import { BandejaSolicitudDto } from "./dto/BandejaSolicitud.dto";

const INFO = "info";
const WARN = "warn";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const ALIADOS_HIPOTECARIO_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";

@Controller()
export class AliadosHipotecarioController {
    
    constructor(
        private readonly logger: Logger,
        private readonly aliadosHipotecarioService: AliadosHipotecarioService,
    ) {
        this.logger.setDetails({
            controllerName: "Aliados Hipotecario",
            description: "Aliados Hipotecario controller",
        });
    }

    // instanciacion del proceso Aliados Hipotecario
    @MessagePattern("SISTEMA_BPM_INICIAR_ALIADOS_HIPOTECARIO")
    async getIniciarWorkflow(@Payload() payload: any,
    ) {
        this.logger.log((model) => model.Event(events.toRecive.iniciarAH).Message(MESSAGE_RECEIVED));
        await this.startProcess(payload);
    }

    //  etapa: Autorización otp
    @MessagePattern("SISTEMA_BPM_ALIADOS_HIPOTECARIO_AUTORIZACION_OTP")
    async startStageAutorizacionOTP(@Payload() payload: EventManagerMessage) {
        this.logger.log((model) => model.Event(events.toRecive.taskAutorizacionOTP).Message(MESSAGE_RECEIVED));
        await this.execTaskAutorizacionOTP(payload);
    }

    @MessagePattern("SISTEMA_BPM_ALIADOS_HIPOTECARIO_BANDEJA_SOLICITUD")
    async startStageBandejaSolicitud(@Payload() payload: EventManagerMessage) {
        this.logger.log((model) => model.Event(events.toRecive.taskBandejaSolicitud).Message(MESSAGE_RECEIVED));
        await this.execTaskBandejaSolicitud(payload);
    }

    @MessagePattern("SISTEMA_BPM_ALIADOS_HIPOTECARIO_OBTENER_BANDEJA")
    async searchTaskAH(payload: any) {
        this.logger.log((model) => model.Event(events.toRecive.searchTaskAH).Message(MESSAGE_RECEIVED));
        await this.aliadosHipotecarioService.emitirListaTareasAH(payload);
    }
    
    private async execTaskAutorizacionOTP(payload: EventManagerMessage<AutorizacionOtpDTO, any>) {
        let resultTask: MessageResult = { succeded: false, message: "", data: {} };
        try {
            if (payload.tokenIsValid) {
                const result = await this.aliadosHipotecarioService.execTaskAutorizacionOTP(payload);
                if (result) {
                    
                    if(result.isComplete==true){
                        resultTask.succeded = true;
                        resultTask.message = "Tarea ejecutada Satisfactoriamente.";
                    }else{
                        resultTask.succeded = false;
                        resultTask.message = "Tarea no pudo ser ejecutada."; 
                    }
                    resultTask.data = result;
                } else {
                    resultTask.succeded = false;
                    resultTask.message = "Ha ocurrido un error";
                    resultTask.data = result;
                }
            } else {
                this.logger.warn(`Error al validar el token en Mensaje ${events.toRecive.taskAutorizacionOTP}`);
            }
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.controller, Method: execTaskAutorizacionOTP", message: error.message });
            resultTask.succeded = false;
            resultTask.message = "Ha ocurrido un error";
            resultTask.data = error;
        }
        this.aliadosHipotecarioService.emitirResultado(events.toEmit.resultTaskAutorizacionOTP, payload.headers, resultTask);
    }

    public async startProcess(payload: any) {
        console.log(INFO, `Mensaje recibido en ${events.toRecive.iniciarAH}: ` + JSON.stringify(payload));
        let resultadoInicioAH: MessageResult = { succeded: false, message: "", data: {} };
        const ALIADOS_HIPOTECARIO_INSTANCE_FAILED_MESSAGE_ERROR = `Error al validar el token en Mensaje ${events.toEmit.resultadoIniciarAH}`;

        try {
            if (payload.tokenIsValid) {
                let aliadosHipotecario;
                let identificationNumber: string;
                let aliado: number;
                if (payload.data.type === 'simple') {
                    aliadosHipotecario = new AliadosHipotecarioSimple();
                    aliadosHipotecario = payload.data;
                    identificationNumber = aliadosHipotecario.numeroIdentificacion;
                    aliado = aliadosHipotecario.idCliente;
                } else if (payload.data.type === 'precalificar') {
                    aliadosHipotecario = new AliadosHipotecarioPrecalificar();
                    aliadosHipotecario = payload.data;
                    aliado = aliadosHipotecario.idCliente;
                    identificationNumber = aliadosHipotecario.solicitante.find(solicitante => solicitante.tipoSolicitante === 'TITULAR')?.numeroIdentificacion || null;
                }

                const result = await this.aliadosHipotecarioService.startProcessAH(identificationNumber, aliado, payload);
                resultadoInicioAH = this.validateResultInstanciation(result, resultadoInicioAH);
            } else {
                this.logger.warn(ALIADOS_HIPOTECARIO_INSTANCE_FAILED_MESSAGE_ERROR);
                this.setErrorResult(ALIADOS_HIPOTECARIO_INSTANCE_FAILED_MESSAGE_ERROR, resultadoInicioAH);
            }
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.controller, Method: startProcessAliadosHipotecario", message: error.message });
            resultadoInicioAH = this.setErrorResult(error, resultadoInicioAH);
        }
        this.aliadosHipotecarioService.emitirResultado(events.toEmit.resultadoIniciarAH, payload.headers, resultadoInicioAH);
    }

    private async execTaskBandejaSolicitud(payload: EventManagerMessage<BandejaSolicitudDto, any>) {
        let resultTask: MessageResult = { succeded: false, message: "", data: {} };
        try {
            if (payload.tokenIsValid) {
                const result = await this.aliadosHipotecarioService.execTaskBandejaSolicitud(payload);
                if (result) {
                    if(result.isComplete==true){
                        resultTask.succeded = true;
                        resultTask.message = "Tarea ejecutada Satisfactoriamente.";
                    }else{
                        resultTask.succeded = false;
                        resultTask.message = "Tarea no pudo ser ejecutada."; 
                    }
                    resultTask.data = result;
                } else {
                    resultTask.succeded = false;
                    resultTask.message = "Ha ocurrido un error";
                    resultTask.data = result;
                }
            } else {
                this.logger.warn(`Error al validar el token en Mensaje ${events.toRecive.taskBandejaSolicitud}`);
            }
        } catch (error) {
            this.logger.printError({ source: "File: aliados-hipotecario.controller, Method: execTaskBandejaSolicitud", message: error.message });
            resultTask.succeded = false;
            resultTask.message = "Ha ocurrido un error";
            resultTask.data = error;
        }
        this.aliadosHipotecarioService.emitirResultado(events.toEmit.resultTaskBandejaSolicitud, payload.headers, resultTask);
    }

    private validateResultInstanciation(result: any, resultadoInicioAH: MessageResult): MessageResult {
        if (result.isNew === false || result.caseId === 0) {
            resultadoInicioAH.succeded = false;
            resultadoInicioAH.message = result.isNew ? STANDARD_ERROR_MESSAGE : "Cliente posee proceso en curso.";
            resultadoInicioAH.data = result;
        } else {
            resultadoInicioAH.succeded = true;
            resultadoInicioAH.message = ALIADOS_HIPOTECARIO_PROCESS_INSTANCE_SUCCESS;
            resultadoInicioAH.data = result;
        }
        return resultadoInicioAH;
    }

    private setErrorResult(error: any, resultadoInicioAH: MessageResult): MessageResult {
        resultadoInicioAH.succeded = false;
        resultadoInicioAH.message = STANDARD_ERROR_MESSAGE;
        resultadoInicioAH.data = error;

        return resultadoInicioAH;
    }

    public async emitirAsignacionAH(data: any, res: Response) {
        try {
            await this.aliadosHipotecarioService.emitirAsignacionAH(data);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }
}
