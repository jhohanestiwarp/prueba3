import { Controller } from "@nestjs/common";
import { RabbitService } from "../rabbit/services/rabbit/rabbit.service";
import { Logger } from "../logger/services/logger.service";
import { NotificationServices } from "./ms-notification.service";

@Controller()
export class MicroservicesController{
    
    constructor(
        private readonly rabbit: RabbitService,
        private readonly logger: Logger,
        private readonly notificationServices: NotificationServices
    ){
         //this is intentional
    }
    
   
    

}