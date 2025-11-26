import { EventManagerMessage } from "@apap/event-decorator-companion";
import { ArgumentsHost, Catch, ExceptionFilter } from "@nestjs/common";
import { ValidationError } from "class-validator";
import { PayloadIncorrectException } from "../exceptions/payload-incorrect.exception";
import { RabbitService } from "../services/rabbit/rabbit.service";

@Catch(PayloadIncorrectException)
export class PayloadIncorrectExceptionFilter
  implements ExceptionFilter<PayloadIncorrectException> {
  constructor(private rabbit: RabbitService) {}
  async catch(exception: PayloadIncorrectException, host: ArgumentsHost) {
    const payload = host.getArgByIndex(0) as EventManagerMessage;

    await this.rabbit.appEventManager.emitEncrypt(
      EventManagerMessage.Instance({ ...payload }).Action(
        exception.errorEvent
          ? exception.errorEvent
          : `${payload.action}_RESPONSE`,
      ).Fail(exception.message, exception),
    );
  }
}
