import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import { BonitaUtilsService } from '../../modules/common/bonita/utils/bonita-utils.service';
import { RabbitService } from '../../modules/common/rabbit/services/rabbit/rabbit.service';
import { events } from './cuenta-digital.events';
import { Logger } from "../../modules/common/logger/services/logger.service";


@Injectable()
export class CuentaDigitalService {
    constructor(
        private readonly rabbit: RabbitService,
        private readonly bonitaUtilsService: BonitaUtilsService,
        private readonly logger: Logger
    ) {
        //is intenctional
    }
    
    public async emitirNotificacion(payload: any) {
        try {
            await this.emitEventSuccess(payload, events.toEmit.enviarNotificacion);
            return { message: "message received !", say: payload.data };
        } catch (error) {
            this.logger.printError({ source: "File: cuentadigital.services, Method: emitirResultadoCuentaDigital", message: error.message });
        }
    }
    
    // utilidades
    private async emitEventSuccess(payload: any, eventName: string) {
        await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance({ ...payload })
                .Action(eventName)
                .Send( payload.data )
        );

    }

}