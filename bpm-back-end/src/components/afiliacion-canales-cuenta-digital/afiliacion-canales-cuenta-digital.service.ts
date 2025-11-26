import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import { BonitaUtilsService } from '../../modules/common/bonita/utils/bonita-utils.service';
import { DataToInstance } from '../../modules/common/bonita/utils/dto/data-to-instance.dto';
import { TaskToExecute } from '../../modules/common/bonita/utils/dto/task-to-execute.dto';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { bonitaUrlCatalog } from '../../modules/common/bonita/config/bonita-url-catalog.config';
import { afiliacionCanalesCuentaDigitalContracts } from './afiliacion-canales-cuenta-digital.contracts';
import { events } from './afiliacion-canales-cuenta-digital.events';
import { AfiliacionCanalesCuentaDigitalDTO } from '../dto/afiliacion-canales-cuenta-digital.dto';
import { Logger } from "../../modules/common/logger/services/logger.service";
import { AfiliacionCanalesCuentaDigitalPersonaDTO } from './dto/afiliacion-canales-cuenta-digital-dto';


@Injectable()
export class AfiliacionCanalesCuentaDigitalService {
    constructor(
        private readonly rabbit: RabbitService,
        private readonly bonitaUtilsService: BonitaUtilsService,
        private readonly logger: Logger
    ) {
        //is intenctional
    }

    public async startProcessAfiliacionCanalesCuentaDigital(afiliacioncanalescuentadigital: AfiliacionCanalesCuentaDigitalDTO, payload: any) {
        try {
            payload.persona = afiliacioncanalescuentadigital.persona;
            let processData = this.setDataStage(payload, "StartProcess");
            return await this.bonitaUtilsService.startProcess(this.setDataToinstance(payload, processData, afiliacioncanalescuentadigital.persona));
        }
        catch (error) {
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.services, Method: startProcessDDM", message: error.message });
        }
    }


    public async execTask(payload: any, stage: string) {
        try {

            let dataHT = this.setDataStage(payload, stage);
            return await this.bonitaUtilsService.executeHumanTask(this.setTaskToExecute(payload, dataHT));

        } catch (error) {
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.services, Method: execTask", message: error.message });
        }
    }


    //METODOS WEB bonita
    public async emitirResultadoAfiliacionCanalesCuentaDigital(payload: any) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital);
            return { message: "message received !", say: payload.data };
        } catch (error) {
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.services, Method: emitirResultadoAfiliacionCanalesCuentaDigital", message: error.message });
        }
    }
    
    public async enviarNotificacion(payload, eventName: string) {
        try {
            await this.emitEventSuccess(payload, eventName);
        } catch (error) {
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.services, Method: notificacion", message: error.message });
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
            this.logger.printError({ source: "File: afiliacioncanalescuentadigital.services, Method: emitirResultado", message: error.message });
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
            processName: bonitaUrlCatalog.process.AfiliacionCanalesCuentaDigital
        };
    }
    
    private setDataStage(payload: any, stageName: string): object {
        let data = afiliacionCanalesCuentaDigitalContracts[stageName](payload);
        return data[stageName];
    }
    
    private setDataToinstance(payload: any, data: any, afiliacionCanalesCuentaDigitalPersonaDTO: AfiliacionCanalesCuentaDigitalPersonaDTO): DataToInstance {
        return {
            idCliente: payload.data.idCliente,
            persona: afiliacionCanalesCuentaDigitalPersonaDTO,
            data: data,
            token: payload.token,
            processName: bonitaUrlCatalog.process.AfiliacionCanalesCuentaDigital
        };
    }

}