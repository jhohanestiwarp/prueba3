import { Controller } from "@nestjs/common";
import { BonitaMessageService } from "./service/bonita-message.service";
import { BonitaService } from "./service/bonita.service";
import { MessageResult } from "./message-result.dto";
import { AssignTask } from "./dto/assign-task.dto";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { RabbitService } from "../rabbit/services/rabbit/rabbit.service";
import { Logger } from "../logger/services/logger.service";
import { events } from "./bonita.events";

@Controller()
export class BonitaMessageController {

    constructor(
        private readonly bonitaService:BonitaService,
        private readonly rabbit: RabbitService,
        private readonly logger: Logger,
        private readonly bonitaMessageService:BonitaMessageService,
        ){}

        
 @MessagePattern("SISTEMA_BPM_ASIGNAR_TAREA_HUMANA")
 async capturaKYC(@Payload() payload:
     EventManagerMessage,
 ) {
   this.asignarTareaHumana(payload);
   this.logger.log((model) =>
     model.Event("SISTEMA_BPM_ASIGNAR_TAREA_HUMANA").Message("message received !")
   );

    await this.rabbit.appEventManager.emitEncrypt(
     EventManagerMessage.Instance({ ...payload })
       .Action("SISTEMA_BPM_ASIGNAR_TAREA_HUMANA_RESPONSE")
       .Success({ message: "message received !", say: payload.data }),
   );
}

public async asignarTareaHumana(payload: any) {
    console.log("info", "Mensaje recibido en SISTEMA_BPM_ASIGNAR_TAREA_HUMANA: " + JSON.stringify(payload));
    let messageResult: MessageResult = { succeded: false, message: "", data: {} };
    try {
      if (payload.tokenIsValid) {
        const assignTask: AssignTask = payload.data;

        if (assignTask.taskId === null || assignTask.taskId === '') {
          this.logger.warn("Debe enviar el id de la tarea que desea asignar 'taskId'");
          messageResult.succeded = false;
          messageResult.message = "Debe enviar el id de la tarea que desea asignar 'taskId'";
          this.bonitaMessageService.emitirResultado(events.toEmit.resultadoAsignarTareaHumana,payload.headers, messageResult);
        }
        else {
          let loginData = await this.bonitaService.loginBonita(payload.token, assignTask.user);

          let resultado = await this.bonitaService.assignHumanTask(loginData, assignTask.taskId);
          if (resultado !== undefined) {
            messageResult.succeded = true;
            messageResult.message = "La tarea ha sido asignada de manera correcta.";
            this.bonitaMessageService.emitirResultado(events.toEmit.resultadoAsignarTareaHumana,payload.headers, messageResult);
          }
          else {
            messageResult.succeded = false;
            messageResult.message = "La tarea no pudo ser asignada.";
            this.bonitaMessageService.emitirResultado(events.toEmit.resultadoAsignarTareaHumana,payload.headers, messageResult);
          }

        }

      } else {
        messageResult.succeded = false;
        messageResult.message = "Error al validar el token en Mensaje SISTEMA_BPM_ASIGNAR_TAREA_HUMANA";
        this.bonitaMessageService.emitirResultado(events.toEmit.resultadoAsignarTareaHumana,payload.headers, messageResult);
        this.logger.warn("Error al validar el token en Mensaje SISTEMA_BPM_ASIGNAR_TAREA_HUMANA");
      }
    } catch (error) {
      this.logger.printError({source:"",message:error.message});

      messageResult.succeded = false;
      messageResult.message = "Ha ocurrido un error.";
      this.bonitaMessageService.emitirResultado(events.toEmit.resultadoAsignarTareaHumana,payload.headers, messageResult);
    }
  }

}