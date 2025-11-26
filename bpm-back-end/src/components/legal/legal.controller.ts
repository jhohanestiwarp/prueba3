import { Controller } from "@nestjs/common";
import { Payload,MessagePattern } from "@nestjs/microservices";
import { RabbitService } from "../../modules/common/rabbit/services/rabbit/rabbit.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Logger } from "../../modules/common/logger/services/logger.service";
import {SolicitudBandejaLegalMenor} from "./dto/solicitud-bandeja-legal-debida-menor.dto"
import { PayloadValidationPipe } from "../../modules/common/pipes/validate-payload.pipe";
import {LegalService } from "./legal.service";

@Controller()
export class LegalController {
  constructor(
    private readonly rabbit: RabbitService,
    private readonly logger: Logger,
    private readonly legalService: LegalService,
  ) {
  }

 @MessagePattern("SISTEMA_BPM_OBTENER_BANDEJA_LEGAL")
  async getBandejaLegal(@Payload() payload:
      EventManagerMessage,
  ) {
      this.logger.log((model) =>
      model.Event("SISTEMA_BPM_OBTENER_BANDEJA_LEGAL").Message(JSON.stringify(payload))
      );
      const result = await this.legalService.emitirListaValidacionLegal(payload); 
      await this.rabbit.appEventManager.emitEncrypt(
        EventManagerMessage.Instance({ ...payload })
          .Action("SISTEMA_BPM_RESULTADO_BANDEJA_LEGAL")
          .Send(result)
    );
 }

 @MessagePattern("SISTEMA_BPM_VALIDACION_LEGAL")
 async validacionLegal(@Payload() payload:
   EventManagerMessage,
 ) {
    this.logger.log((model) =>
    model.Event("SISTEMA_BPM_VALIDACION_LEGAL").Message(JSON.stringify(payload))
    );
    const result = await this.legalService.execTaskValidacion(payload);
    this.emitirResultado("SISTEMA_BPM_RESULTADO_VALIDACION_LEGAL", payload.headers,result)
    await this.rabbit.appEventManager.emitEncrypt(
      EventManagerMessage.Instance({ ...payload })
        .Action("SISTEMA_BPM_RESULTADO_VALIDACION_LEGAL")
        .Success({ message: "message received !", say: payload.data }),
    );
 }

  public async emitirResultado(eventName: any, header:any, resultado:any) {
    try {
    const result={...resultado,headers:header}
        await this.rabbit.appEventManager.emitEncrypt(
          EventManagerMessage.Instance(result)
            .Action(eventName)
            .Send(resultado),
            );

    } catch (error) {
          this.logger.printError({source:"File: legal.controller, Method: emitirResultado", message:error.message});
    }
  }
}
