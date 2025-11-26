import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import { BonitaUtilsService } from '../../modules/common/bonita/utils/bonita-utils.service';
import { DataToInstance } from '../../modules/common/bonita/utils/dto/data-to-instance.dto';
import { TaskToExecute } from '../../modules/common/bonita/utils/dto/task-to-execute.dto';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { PersonaWFDTO } from '../dto/persona-wf.dto';
import { precalificacionwfContracts } from './precalificacion-wf.contracts';
import { events } from './precalificacion-wf.events';
import { PrecalificacionWfDTO } from '../dto/precalificacion-wf.dto';
import { Logger } from "../../modules/common/logger/services/logger.service";


@Injectable()
export class PrecalificacionWfService {
    constructor(
        private readonly rabbit: RabbitService,
        private readonly bonitaUtilsService: BonitaUtilsService,
        private readonly logger: Logger
    ) {
        //is intenctional
    }

    public async  startProcessPrecalificacionWf(precalificacion: PrecalificacionWfDTO, payload: any) {
        try {
            payload.persona = precalificacion.persona;
            let processData = this.setDataStage(payload, "StartProcess");
            return await this.bonitaUtilsService.startProcess(this.setDataToinstance(payload, processData, precalificacion.persona));
        }
        catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.services, Method: startProcessPrecalificacionWf", message: error.message });
        }
    }


    public async execTask(payload: any, stage: string) {
        try {

            let dataHT = this.setDataStage(payload, stage);
            return await this.bonitaUtilsService.executeHumanTask(this.setTaskToExecute(payload, dataHT));

        } catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.services, Method: execTask", message: error.message });
        }
    }


    //METODOS WEB bonita
    public async emitirResultadoPrecalificacionWf(payload: any) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.resultadoIniciarPrecalificacionWf);
            return { message: "message received !", say: payload.data };
        } catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.services, Method: emitirResultadoPrecalificacionWf", message: error.message });
        }
    }
    
    public async emitirResultadoRiesgos(payload: any) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.emitirResultadoRiesgos);
            return { message: "message received !", say: payload.data };
        } catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.services, Method: emitirResultadoPrecalificacionWf", message: error.message });
        }
    }

    public async enviarNotificacion(payload, eventName: string) {
        try {
            await this.emitEventSuccess(payload, eventName);
        } catch (error) {
            this.logger.printError({ source: "File: precalificacionwf.services, Method: notificacion", message: error.message });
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
            this.logger.printError({ source: "File: precalificacionwf.services, Method: emitirResultado", message: error.message });
        }
    }
    
    // utilidades
    private async emitEventSuccess(payload: any, eventName: string) {
        await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance({ ...payload })
                .Action(eventName)
                .Success({... payload.data })
        );
    }

    private setTaskToExecute(payload: any, data: any): TaskToExecute {
        return {
            idCliente: payload.data.idCliente,
            data: data,
            token: payload.token,
            processName: bonitaUrlCatalog.process.PrecalificacionWf
        };
    }
    
    private setDataStage(payload: any, stageName: string): object {
        let data = precalificacionwfContracts[stageName](payload);
        return data[stageName];
    }
    
    private setDataToinstance(payload: any, data: any, personaWF: PersonaWFDTO): DataToInstance {
        return {
            idCliente: payload.data.idCliente,
            persona: personaWF,
            data: data,
            token: payload.token,
            processName: bonitaUrlCatalog.process.PrecalificacionWf
        };
    }

}