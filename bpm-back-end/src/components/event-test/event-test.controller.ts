import { Controller } from "@nestjs/common";
import { EventPattern, Payload } from "@nestjs/microservices";
import { EventTestService } from "./event-test.service";
import { RabbitService } from "../../modules/common/rabbit/services/rabbit/rabbit.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { CreateEventTestDto } from "./dto/create-event-test.dto";
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";

@Controller()
export class EventTestController {
  constructor(
    private readonly eventTestService: EventTestService,
    private readonly rabbit: RabbitService,
    private readonly logger: Logger,
  ) {
    this.logger.setDetails({
      controllerName: "event test",
      description: "event test controller",
    });
  }

  @EventPattern("GET_TEST")
  async getTest(
    @Payload(new PayloadValidationPipe(CreateEventTestDto)) payload:
      EventManagerMessage<CreateEventTestDto>,
  ) {
    this.logger.log((model) =>
      model.Event("GET_TEST").Message("message received !")
    );

    await this.rabbit.appEventManager.emitEncrypt(
      EventManagerMessage.Instance({ ...payload })
        .Action("GET_TEST_RESPONSE")
        .Success({ message: "message received !", say: payload.data }),
    );
  }

  @EventPattern("GET_EMIT_AND_WAIT_TES")
  getEmitAndWaitTest(
    @Payload(new PayloadValidationPipe(CreateEventTestDto)) payload:
      EventManagerMessage<CreateEventTestDto>,
  ) {
    this.logger.log((model) =>
      model.Event("GET_EMIT_AND_WAIT_TES").Message("message received !")
    );

    return EventManagerMessage.Instance({ ...payload })
      .Action("GET_TEST_RESPONSE")
      .Success({ message: "message received !", say: payload.data });
  }
}
