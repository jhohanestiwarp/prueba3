import { EventManagerMessage } from '@apap/event-decorator-companion';
import { Injectable } from '@nestjs/common';
import { Logger } from 'src/modules/common/logger/services/logger.service';
import { RabbitService } from 'src/modules/common/rabbit/services/rabbit/rabbit.service';
import { BaseEventDTO } from './dto/base-event.dto';

@Injectable()
export class CreditCardService {
    constructor(
        private readonly logger: Logger,
        private readonly rabbit: RabbitService,
    ) {
        this.logger.setDetails({
            serviceName: "CreditCardService",
            description: "Servicio para manejar operaciones relacionadas con tarjetas de crédito",
        });
    }

    async emitMessage(data: BaseEventDTO, eventName: string) {
        try {
            // Emit the event using RabbitMQ
            await this.rabbit.appEventManager.emitEncrypt(
                EventManagerMessage.Instance({ ...data })
                    .Action(eventName)
                    .Send(data.data),
            );
        } catch (error) {
            this.logger.printError({
                source: "File: credit-card.service.ts, Method: emitMessage",
                message: error.message,
            });
            throw error; // Re-throw to let the global filter handle it
        }
    }
  
}
