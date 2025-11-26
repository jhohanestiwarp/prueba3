import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import { BonitaUtilsService } from '../../modules/common/bonita/utils/bonita-utils.service';
import { DataToInstance } from '../../modules/common/bonita/utils/dto/data-to-instance.dto';
import { TaskToExecute } from '../../modules/common/bonita/utils/dto/task-to-execute.dto';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { PersonaWFDTO } from '../dto/persona-wf.dto';
import { workflowContracts } from './workflow.contracts';
import { events } from './workflow.events';
import { WorkflowEventDto } from './dto/workflow-event.dto';
import { PersonDto } from './dto/person.dto';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { BaseEventDTO } from './dto/base-event.dto';


@Injectable()
export class WorkflowService {
    constructor(
        private readonly rabbit: RabbitService,
        private readonly bonitaUtilsService: BonitaUtilsService,
        private readonly logger: Logger
    ) {
        //is intenctional
    }

    public async startProcessWorkflow(payload: EventManagerMessage<WorkflowEventDto>) {
        try {
            let processData = this.setDataStage(payload, "StartProcess");
            const personaWF = this.mapToPersonaWF(payload.data.person);
            return await this.bonitaUtilsService.startProcess(
                this.setDataToinstance(
                    payload,
                    processData,
                    personaWF,
                    [] // Not implemented in the original code, assuming no coacreditados for now
                )
            );
        }
        catch (error) {
            this.logger.printError({ source: "File: workflow.services, Method: startProcessWorkflow", message: error.message });
        }
    }

    /**
     * Maps PersonDto to PersonaWFDTO for bonita process instance
     * @param person Person data from workflow event
     * @returns PersonaWFDTO formatted for bonita
     */
    private mapToPersonaWF(person: PersonDto): PersonaWFDTO {
        return {
            idCliente: person.id,
            tipoIdentificacion: person.documentType,
            numeroIdentificacion: person.document,
            nombres: person.names,
            apellidos: person.lastNames,
            fechaNacimiento: person.birthDate,
            tipoCliente: person.customerType,
            genero: person.gender,
            nacionalidad: person.nationality,
            oferta: '', // pendiente por definir
        };
    }

    public async execTask(payload: any, stage: string) {
        try {

            let dataHT = this.setDataStage(payload, stage);
            return await this.bonitaUtilsService.executeHumanTask(this.setTaskToExecute(payload, dataHT));

        } catch (error) {
            this.logger.printError({ source: "File: workflow.services, Method: execTask", message: error.message });
        }
    }


    //METODOS WEB bonita
    public async emitirResultadoWorkflow(payload: any) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.resultadoIniciarWorkflow);
            return { message: "message received !", say: payload.data };
        } catch (error) {
            this.logger.printError({ source: "File: workflow.services, Method: emitirResultadoWorkflow", message: error.message });
        }
    }

    public async enviarNotificacion(payload, eventName: string) {
        try {
            await this.emitEventSuccess(payload, eventName);
        } catch (error) {
            this.logger.printError({ source: "File: workflow.services, Method: notificacion", message: error.message });
        }
    }

    //eventos actividades
    public async emitirResultado(eventName: any, header: any, resultado: any) {
        try {
            const result = { ...resultado, headers: header }
            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance(result)
                    .Action(eventName)
                    .Send(resultado),
            );

        } catch (error) {
            this.logger.printError({ source: "File: workflow.services, Method: emitirResultado", message: error.message });
        }
    }

    // utilidades
    private async emitEventSuccess(payload: any, eventName: string) {
        await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance({ ...payload })
                .Action(eventName)
                .Success({ message: "message received !", say: payload.data })
        );
    }

    private setTaskToExecute(payload: any, data: any): TaskToExecute {
        return {
            idCliente: payload.data.idCliente,
            data: data,
            token: payload.token,
            processName: bonitaUrlCatalog.process.Workflow
        };
    }

    private setDataStage(payload: EventManagerMessage<WorkflowEventDto>, stageName: string): object {
        let data = workflowContracts[stageName](payload);
        return data;
    }

    private setDataToinstance(payload: EventManagerMessage<WorkflowEventDto>, data: any, personaWF: PersonaWFDTO, coacreditados: PersonaWFDTO[]): DataToInstance {
        return {
            idCliente: personaWF.idCliente,
            persona: personaWF,
            coacreditados: coacreditados,
            data: data,
            token: payload.token,
            processName: bonitaUrlCatalog.process.Workflow
        };
    }

    async emitMessage(data: BaseEventDTO, eventName: string) {
        try {
            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance({ ...data })
                    .Action(eventName)
                    .Send(data.data),
            );
        } catch (error) {
            this.logger.printError({
                source: "File: workflow.service.ts, Method: emitMessage",
                message: error.message,
            });
            throw error;
        }
    }

}
