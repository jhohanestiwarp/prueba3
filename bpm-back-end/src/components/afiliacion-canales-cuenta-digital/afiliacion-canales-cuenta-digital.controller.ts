import { EventManagerMessage } from "@apap/event-decorator-companion";
import { HttpStatus, Controller } from "@nestjs/common";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { Response } from 'express';
import { MessageResult } from "../../modules/common/bonita/message-result.dto";
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import { IniciarDDMDto } from "../debida-diligencia-menor/dto/iniciar-debida-diligencia-menores.dto";
import { AfiliacionCanalesCuentaDigitalDTO } from "../dto/afiliacion-canales-cuenta-digital.dto";
import { events } from "./afiliacion-canales-cuenta-digital.events";
import { AfiliacionCanalesCuentaDigitalService } from "./afiliacion-canales-cuenta-digital.service";


const INFO = "info";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const AFILIACIONCANALESCUENTADIGITAL_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";

@Controller()
export class AfiliacionCanalesCuentaDigitalController {

    constructor(

        private readonly logger: Logger,
        private readonly AfiliacionCanalesCuentaDigitalService: AfiliacionCanalesCuentaDigitalService,
        private readonly bonitaMessageService: BonitaMessageService,
    ) {
        this.logger.setDetails({
            controllerName: "AfiliacionCanalesCuentaDigital",
            description: "AfiliacionCanalesCuentaDigital controller",
        });
    }

    // instanciacion del proceso afiliacioncanalescuentadigital
    @MessagePattern("SISTEMA_BPM_INICIAR_AFILIACION_CANALES_CUENTA_DIGITAL")
    async getIniciarAfiliacionCanalesCuentaDigital(@Payload() payload:
        EventManagerMessage,
    ) {
        this.logger.log((model) => model.Event(events.toRecive.iniciarAfiliacionCanalesCuentaDigital).Message(MESSAGE_RECEIVED));
        await this.startProcess(payload);
    }


    public async startProcess(payload: any) {
        console.log(INFO, `Mensaje recibido en ${events.toRecive.iniciarAfiliacionCanalesCuentaDigital}: ` + JSON.stringify(payload));
        let afiliacioncanalescuentadigital: AfiliacionCanalesCuentaDigitalDTO;
        let resultadoInicioAfiliacionCanalesCuentaDigital: MessageResult = { succeded: false, message: "", data: {} };
        const AFILIACIONCANALESCUENTADIGITAL_INSTANCE_FAILED_MESSAGE_ERROR = `Error al validar el token en Mensaje ${events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital}`;

        try {
            if (payload.tokenIsValid) {
                afiliacioncanalescuentadigital = payload.data;
                const result = await this.AfiliacionCanalesCuentaDigitalService.startProcessAfiliacionCanalesCuentaDigital(afiliacioncanalescuentadigital, payload);
                resultadoInicioAfiliacionCanalesCuentaDigital = this.validateResultInstanciation(result, resultadoInicioAfiliacionCanalesCuentaDigital);
                this.AfiliacionCanalesCuentaDigitalService.emitirResultado(events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital, payload.headers, resultadoInicioAfiliacionCanalesCuentaDigital);
            } else {
                this.logger.warn(AFILIACIONCANALESCUENTADIGITAL_INSTANCE_FAILED_MESSAGE_ERROR);
                this.setErrorResult(AFILIACIONCANALESCUENTADIGITAL_INSTANCE_FAILED_MESSAGE_ERROR, resultadoInicioAfiliacionCanalesCuentaDigital);
                this.AfiliacionCanalesCuentaDigitalService.emitirResultado(events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital, payload.headers, resultadoInicioAfiliacionCanalesCuentaDigital);
            }
        } catch (error) {
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.controller, Method: startProcessAfiliacionCanalesCuentaDigital", message: error.message });
            resultadoInicioAfiliacionCanalesCuentaDigital = this.setErrorResult(error, resultadoInicioAfiliacionCanalesCuentaDigital);
            this.AfiliacionCanalesCuentaDigitalService.emitirResultado(events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital, payload.headers, resultadoInicioAfiliacionCanalesCuentaDigital);
        }
    }

    private validateResultInstanciation(result: any, resultadoInicioAfiliacionCanalesCuentaDigital: MessageResult): MessageResult {
        if (result.isNew === false) {
            resultadoInicioAfiliacionCanalesCuentaDigital.succeded = false;
            resultadoInicioAfiliacionCanalesCuentaDigital.message = "Cliente posee proceso en curso.";
            resultadoInicioAfiliacionCanalesCuentaDigital.data = result;
        } else {
            resultadoInicioAfiliacionCanalesCuentaDigital.succeded = true;
            resultadoInicioAfiliacionCanalesCuentaDigital.message = AFILIACIONCANALESCUENTADIGITAL_PROCESS_INSTANCE_SUCCESS;
            resultadoInicioAfiliacionCanalesCuentaDigital.data = result;
        }
        return resultadoInicioAfiliacionCanalesCuentaDigital;
    }


    @MessagePattern("SISTEMA_BPM_ETAPA_AFILIACION_CANALES_CUENTA_DIGITAL")
    async capturaKYC(@Payload() payload:
        EventManagerMessage<IniciarDDMDto>,
    ) {
        const EVENT_NAME = "SISTEMA_BPM_ETAPA_AFILIACION_CANALES_CUENTA_DIGITAL";
        this.execTask(payload,"EtapaAfiliacionCanalesCuentaDigital",EVENT_NAME);
        this.logger.log((model) =>
            model.Event(EVENT_NAME).Message(MESSAGE_RECEIVED)
        );
    }
    
    public async execTask(payload: any, stageName: string, eventName: string) {
        console.log(INFO, `Mensaje recibido en ${eventName}: ` + JSON.stringify(payload));
        let resultadoTarea: MessageResult = { succeded: false, message: "", data: {} };

        try {
            if (payload.tokenIsValid) {
                const result = await this.AfiliacionCanalesCuentaDigitalService.execTask(payload,stageName);
                resultadoTarea =this.validateResultExecution(result, resultadoTarea);
                this.AfiliacionCanalesCuentaDigitalService.emitirResultado(events.toEmit[`emitirResultado${stageName}`], payload.headers, resultadoTarea);

            } else {
                this.logger.warn( `Error al validar el token en Mensaje ${eventName}`);
            }
        } catch (error) {
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.controller, Method: execTask", message: error.message });
            resultadoTarea = this.setErrorResult(error, resultadoTarea);
            this.AfiliacionCanalesCuentaDigitalService.emitirResultado(events.toEmit[`emitirResultado${stageName}`], payload.headers, resultadoTarea);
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

    private setErrorResult(error: any, resultadoInicioAfiliacionCanalesCuentaDigital: MessageResult): MessageResult {
        resultadoInicioAfiliacionCanalesCuentaDigital.succeded = false;
        resultadoInicioAfiliacionCanalesCuentaDigital.message = STANDARD_ERROR_MESSAGE;
        resultadoInicioAfiliacionCanalesCuentaDigital.data = error;

        return resultadoInicioAfiliacionCanalesCuentaDigital;
    }

    //METODOS WEB

    public async emitirResultadoAfiliacionCanalesCuentaDigital(payload: any, res: Response) {
        try {
            await this.AfiliacionCanalesCuentaDigitalService.emitirResultadoAfiliacionCanalesCuentaDigital(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

}