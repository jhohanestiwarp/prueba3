import { EventManagerMessage } from "@apap/event-decorator-companion";
import { HttpStatus, Controller } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { Response } from 'express';
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import { IniciarDDMDto } from "../debida-diligencia-menor/dto/iniciar-debida-diligencia-menores.dto";
import { PrecalificacionWfDTO } from "../dto/precalificacion-wf.dto";
import { events } from "./precalificacion-wf.events";
import { PrecalificacionWfService } from "./precalificacion-wf.service";


const INFO = "info";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const PRECALIFICACIONWF_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";

@Controller()
export class PrecalificacionWfController {
    someOtherEndpoint(data: any, res: Response<any, Record<string, any>>) {
        throw new Error("Method not implemented.");
    }
    anotherEndpoint(data: any, res: Response<any, Record<string, any>>) {
        throw new Error("Method not implemented.");
    }

    constructor(

        private readonly logger: Logger,
        private readonly PrecalificacionWfService: PrecalificacionWfService,
        private readonly bonitaMessageService: BonitaMessageService,
    ) {
        this.logger.setDetails({
            controllerName: "PrecalificacionWf",
            description: "PrecalificacionWf controller",
        });
    }

    // instanciacion del proceso precalificacionwf
    @MessagePattern("SISTEMA_BPM_INICIAR_PRECALIFICACIONWF")
    async getIniciarPrecalificacionWf(@Payload() payload:
        EventManagerMessage,
    ) {
        this.logger.log((model) => model.Event(events.toRecive.iniciarPrecalificacionWf).Message(MESSAGE_RECEIVED));
        await this.startProcess(payload);
    }


    public async startProcess(payload: any) {
        console.log(INFO, `Mensaje recibido en ${events.toRecive.iniciarPrecalificacionWf}: ` + JSON.stringify(payload));
        let precalificacionwf: PrecalificacionWfDTO;
        let resultadoInicioPrecalificacionWf: MessageResult = { succeded: false, message: "", data: {} };
        const PRECALIFICACIONWF_INSTANCE_FAILED_MESSAGE_ERROR = `Error al validar el token en Mensaje ${events.toEmit.resultadoIniciarPrecalificacionWf}`;

        try {
            if (payload.tokenIsValid) {
                precalificacionwf = payload.data;
                const result = await this.PrecalificacionWfService.startProcessPrecalificacionWf(precalificacionwf, payload);
                resultadoInicioPrecalificacionWf = this.validateResultInstanciation(result, resultadoInicioPrecalificacionWf);
                this.PrecalificacionWfService.emitirResultado(events.toEmit.resultadoIniciarPrecalificacionWf, payload.headers, resultadoInicioPrecalificacionWf);
            } else {
                this.logger.warn(PRECALIFICACIONWF_INSTANCE_FAILED_MESSAGE_ERROR);
                this.setErrorResult(PRECALIFICACIONWF_INSTANCE_FAILED_MESSAGE_ERROR, resultadoInicioPrecalificacionWf);
                this.PrecalificacionWfService.emitirResultado(events.toEmit.resultadoIniciarPrecalificacionWf, payload.headers, resultadoInicioPrecalificacionWf);
            }
        } catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.controller, Method: startProcessPrecalificacionWf", message: error.message });
            resultadoInicioPrecalificacionWf = this.setErrorResult(error, resultadoInicioPrecalificacionWf);
            this.PrecalificacionWfService.emitirResultado(events.toEmit.resultadoIniciarPrecalificacionWf, payload.headers, resultadoInicioPrecalificacionWf);
        }
    }

    private validateResultInstanciation(result: any, resultadoInicioPrecalificacionWf: MessageResult): MessageResult {
        if (result.isNew === false) {
            resultadoInicioPrecalificacionWf.succeded = false;
            resultadoInicioPrecalificacionWf.message = "Cliente posee proceso en curso.";
            resultadoInicioPrecalificacionWf.data = result;
        } else {
            resultadoInicioPrecalificacionWf.succeded = true;
            resultadoInicioPrecalificacionWf.message = PRECALIFICACIONWF_PROCESS_INSTANCE_SUCCESS;
            resultadoInicioPrecalificacionWf.data = result;
        }
        return resultadoInicioPrecalificacionWf;
    }


    @MessagePattern("SISTEMA_BPM_ETAPA_PRECALIFICACIONWF")
    async capturaKYC(@Payload() payload:
        EventManagerMessage,
    ) {
        const EVENT_NAME = "SISTEMA_BPM_ETAPA_PRECALIFICACIONWF";
        this.execTask(payload,"EtapaPrecalificacionWf",EVENT_NAME);
        this.logger.log((model) =>
            model.Event(EVENT_NAME).Message(MESSAGE_RECEIVED)
        );
    }
    
    public async execTask(payload: any, stageName: string, eventName: string) {
        console.log(INFO, `Mensaje recibido en ${eventName}: ` + JSON.stringify(payload));
        let resultadoTarea: MessageResult = { succeded: false, message: "", data: {} };

        try {
            if (payload.tokenIsValid) {
                const result = await this.PrecalificacionWfService.execTask(payload,stageName);
                resultadoTarea =this.validateResultExecution(result, resultadoTarea);
                this.PrecalificacionWfService.emitirResultado(events.toEmit[`emitirResultado${stageName}`], payload.headers, resultadoTarea);

            } else {
                this.logger.warn( `Error al validar el token en Mensaje ${eventName}`);
            }
        } catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.controller, Method: execTask", message: error.message });
            resultadoTarea = this.setErrorResult(error, resultadoTarea);
            this.PrecalificacionWfService.emitirResultado(events.toEmit[`emitirResultado${stageName}`], payload.headers, resultadoTarea);
        }
    }


    private validateResultExecution(result: any, resultadoTarea: MessageResult): MessageResult {
        if (result) {
            resultadoTarea.succeded = true;
            resultadoTarea.message = "Proceso ejecutado Satisfactoriamente.";
            resultadoTarea.data = result;
        } else {
            resultadoTarea = this.setErrorResult(result, resultadoTarea);
        }
        return resultadoTarea;
    }

    private setErrorResult(error: any, resultadoInicioPrecalificacionWf: MessageResult): MessageResult {
        resultadoInicioPrecalificacionWf.succeded = false;
        resultadoInicioPrecalificacionWf.message = STANDARD_ERROR_MESSAGE;
        resultadoInicioPrecalificacionWf.data = error;

        return resultadoInicioPrecalificacionWf;
    }

    //METODOS WEB


    public async EmitirResultadoRiesgos(payload: any, res: Response) {
        try {
            await this.PrecalificacionWfService.emitirResultadoRiesgos(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }


    public async emitirResultadoPrecalificacionWf(payload: any, res: Response) {
        try {
            await this.PrecalificacionWfService.emitirResultadoPrecalificacionWf(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

}