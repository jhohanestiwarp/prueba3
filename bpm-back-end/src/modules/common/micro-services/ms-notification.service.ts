import { Injectable, HttpStatus } from "@nestjs/common";
import { RabbitService } from "../rabbit/services/rabbit/rabbit.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { Response } from 'express';
import { Logger } from "../logger/services/logger.service";

@Injectable()
export class NotificationServices {
    constructor(
        private readonly logger: Logger,
        private readonly rabbit: RabbitService,
    ){
        //
    }

    public async enviarNotification(payload: any, res: Response){
        try{
           const data = payload.data;
           const headers = payload.headers;
           if(data.PerfilNotification === "Notificacion DD Aprobada"){
                if((data.Body["@noSolicitud"]).substring(0,3) === "DDM"){
                  data.PerfilNotification = process.env.DDM_APROBADA;
                }
           }
           else if(data.PerfilNotification === "Notificacion DD Rechazada"){
            if((data.Body["@noSolicitud"]).substring(0,3) === "DDM"){
                data.PerfilNotification = process.env.DDM_DENEGADA;
            }
           }
           await this.rabbit.appEventManager.emitEncrypt(
            EventManagerMessage.Instance({ ...payload })
              .Action("CONTACTABILITY_SEND_INTERNAL_NOTIFICATION")
              .Send(data,headers),
          );
          return res.status(HttpStatus.OK).send();
        }catch(error){
         this.logger.printError({source:"File: ms-notification-services, Method: enviarNotification", message:error.message});
          return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

}
