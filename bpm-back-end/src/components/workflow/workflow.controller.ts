import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Controller, HttpStatus } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { Response } from 'express';
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { events } from "./workflow.events";
import { WorkflowService } from "./workflow.service";
import { WorkflowEventDto } from './dto/workflow-event.dto';
import { ValidacionWorkflowPipe } from "./pipes/validate-payload-wf";
import { EmitTrackingEventDTO } from "./dto/emit-tracking-event.dto";
import { FinishWorkflowDTO } from "./dto/finis-workflow.dto";

const INFO = "info";
const WARN = "warn";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const WORKFLOW_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";
const WORKFLOW_PROCESS_INSTANCE_FAIL = "Ha ocurrido un error al iniciar el proceso."
const SUCCESS_MESSAGES = "Se hace emitio el tracking de actividades Satisfactoriamente."
const SUCCESS_END_MESSAGES = {
    PROCESSED: 'Proceso ejecutado satisfactoriamente',
    MESSAGE_RECEIVED: 'Mensaje recibido exitosamente',
} as const;

@Controller()
export class WorkflowController {

    constructor(

        private readonly logger: Logger,
        private readonly WorkflowService: WorkflowService,
        private readonly bonitaMessageService: BonitaMessageService,
    ) {
        this.logger.setDetails({
            controllerName: "Workflow",
            description: "Workflow controller",
        });
    }

    // instanciacion del proceso workflow
    @MessagePattern("SISTEMA_BPM_INICIAR_WORKFLOW")
    async getIniciarWorkflow(
        @Payload(new ValidacionWorkflowPipe(WorkflowEventDto)) payload: EventManagerMessage<WorkflowEventDto>,
    ) {
        this.logger.log((model) => model.Event(events.toRecive.iniciarWorkflow).Message(MESSAGE_RECEIVED));
        await this.startProcess(payload);
    }


    public async startProcess(payload: EventManagerMessage<WorkflowEventDto>) {
        console.log(INFO, `Mensaje recibido en ${events.toRecive.iniciarWorkflow}: ` + JSON.stringify(payload));
        let resultadoInicioWorkflow: MessageResult = { succeded: false, message: "", data: {} };
        const WORKFLOW_INSTANCE_FAILED_MESSAGE_ERROR = `Error al validar el token en Mensaje ${events.toEmit.resultadoIniciarWorkflow}`;

        try {
            if (payload.tokenIsValid) {
                const result = await this.WorkflowService.startProcessWorkflow(payload);
                resultadoInicioWorkflow = this.validateResultInstanciation(result, resultadoInicioWorkflow);
                this.WorkflowService.emitirResultado(events.toEmit.resultadoIniciarWorkflow, payload.headers, resultadoInicioWorkflow);
            } else {
                this.logger.warn(WORKFLOW_INSTANCE_FAILED_MESSAGE_ERROR);
                this.setErrorResult(WORKFLOW_INSTANCE_FAILED_MESSAGE_ERROR, resultadoInicioWorkflow);
                this.WorkflowService.emitirResultado(events.toEmit.resultadoIniciarWorkflow, payload.headers, resultadoInicioWorkflow);
            }
        } catch (error) {
            this.logger.printError({ source: "File: workflow.controller, Method: startProcessWorkflow", message: error.message });
            resultadoInicioWorkflow = this.setErrorResult(error, resultadoInicioWorkflow);
            this.WorkflowService.emitirResultado(events.toEmit.resultadoIniciarWorkflow, payload.headers, resultadoInicioWorkflow);
        }
    }

    private validateResultInstanciation(result: any, resultadoInicioWorkflow: MessageResult): MessageResult {
        if (result.isNew === false) {
            resultadoInicioWorkflow.succeded = false;
            resultadoInicioWorkflow.message = "Cliente posee proceso en curso.";
            resultadoInicioWorkflow.data = result;
            resultadoInicioWorkflow.processCode = "WF-0001";
        } else if (result.caseId === 0) {
            resultadoInicioWorkflow.succeded = false;
            resultadoInicioWorkflow.message = `${WORKFLOW_PROCESS_INSTANCE_FAIL} ${result.messageError.message} => ${result.messageError.explanations}`
            resultadoInicioWorkflow.data = result;
        } else {
            resultadoInicioWorkflow.succeded = true;
            resultadoInicioWorkflow.message = WORKFLOW_PROCESS_INSTANCE_SUCCESS;
            resultadoInicioWorkflow.data = result;
        }
        return resultadoInicioWorkflow;
    }


    @MessagePattern("SISTEMA_BPM_ETAPA_WORKFLOW")
    async capturaKYC(@Payload() payload:
        EventManagerMessage,
    ) {
        const EVENT_NAME = "SISTEMA_BPM_ETAPA_WORKFLOW";
        this.execTask(payload, "EtapaWorkflow", EVENT_NAME);
        this.logger.log((model) =>
            model.Event(EVENT_NAME).Message(MESSAGE_RECEIVED)
        );
    }

    public async execTask(payload: any, stageName: string, eventName: string) {
        console.log(INFO, `Mensaje recibido en ${eventName}: ` + JSON.stringify(payload));
        let resultadoTarea: MessageResult = { succeded: false, message: "", data: {} };

        try {
            if (payload.tokenIsValid) {
                const result = await this.WorkflowService.execTask(payload, stageName);
                resultadoTarea = this.validateResultExecution(result, resultadoTarea);
                this.WorkflowService.emitirResultado(events.toEmit[`emitirResultado${stageName}`], payload.headers, resultadoTarea);

            } else {
                this.logger.warn(`Error al validar el token en Mensaje ${eventName}`);
            }
        } catch (error) {
            this.logger.printError({ source: "File: workflow.controller, Method: execTask", message: error.message });
            resultadoTarea = this.setErrorResult(error, resultadoTarea);
            this.WorkflowService.emitirResultado(events.toEmit[`emitirResultado${stageName}`], payload.headers, resultadoTarea);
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

    private setErrorResult(error: any, resultadoInicioWorkflow: MessageResult): MessageResult {
        resultadoInicioWorkflow.succeded = false;
        resultadoInicioWorkflow.message = STANDARD_ERROR_MESSAGE;
        resultadoInicioWorkflow.data = error;

        return resultadoInicioWorkflow;
    }

    //METODOS WEB


    public async emitirResultadoWorkflow(payload: any, res: Response) {
        try {
            await this.WorkflowService.emitirResultadoWorkflow(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async emitirFinalizacionProceso(payload: any, res: Response) {
        console.log(INFO, `Mensaje recibido en emitirFinalizacionProceso` + JSON.stringify(payload));
        try {
            let eventName: string = payload.data?.esAprobado ? events.toEmit.emitirFinalizacionProcesoAprobado : events.toEmit.emitirFinalizacionProcesoRechazado;
            await this.bonitaMessageService.notificarFinalizacionProceso(payload, eventName);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async emitirInicioWorkflow(payload: any, res: Response) {
        console.log(INFO, `Mensaje recibido en emitirInicioWorkflow` + JSON.stringify(payload));
        try {
            await this.bonitaMessageService.notificarAccion(payload, events.toEmit.emitirInicioWorkflow);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async emitirResultadoMsTarjetas(payload: any, res: Response) {
        console.log(INFO, `Mensaje recibido en emitirResultadoMsTarjetas` + JSON.stringify(payload));
        try {
            let statusCode = payload.data?.statusCode;
            let resultSuccess = payload.data?.success;
            let resultSuccessMlv = payload.data?.successMlv;
            let eventName: string;

            eventName = events.toEmit.emitirResultadoMsTarjetas;
            await this.bonitaMessageService.notificarResultadoMsTarjetas(payload, eventName);

            if (resultSuccessMlv === false) {
                if (statusCode === 200 || statusCode === 201) {
                    eventName = events.toEmit.emitirResultadoRechazoMlvMsTarjetas;
                    await this.bonitaMessageService.notificarResultadoMsTarjetas(payload, eventName);
                }

            }

            if (resultSuccessMlv === false) {
                if (statusCode === 200 || statusCode === 201) {
                    eventName = events.toEmit.emitirResultadoRechazoMlvMsTarjetas;
                    await this.bonitaMessageService.notificarResultadoMsTarjetas(payload, eventName);
                } 
                 
            }

            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

    public async emitirActualizacionEstadoActividad(data: EmitTrackingEventDTO, res: Response) {
        try {
            this.logger.log("Procesando solicitud para emitir tracking de actividad");
            const result = await this.WorkflowService.emitMessage(data, events.toEmit.emitirActualizacionEstadoActividad);
            this.logger.log(SUCCESS_MESSAGES);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            this.logger.printError({
                source: "File: workflow.controller.ts, Method: emitirActualizacionEstadoActividad",
                message: error.message
            });
            throw error;
        }
    }

    public async finishWorkflow(data: FinishWorkflowDTO, res: Response) {
        try {
            this.logger.log('Procesando solicitud para finalizar Workflow.');
            const result = await this.WorkflowService.emitMessage(
                data,
                events.toEmit.finalizarWorkflow,
            );
            this.logger.log(SUCCESS_END_MESSAGES.PROCESSED);
            return res.status(HttpStatus.OK).json(result).send();
        } catch (error) {
            this.logger.printError({
                source: 'File: workflow.controller.ts, Method: finishWorkflow',
                message: error.message,
            });
            throw error;
        }
    }

}