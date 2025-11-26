import { Module } from "@nestjs/common"
import { MicroservicesController } from "./micro-services.controller";
import { RouterMicroServices } from "./router-micro-services";
import { NotificationServices } from "./ms-notification.service"
import { RabbitModule } from "../rabbit/rabbit.module";



@Module({
    controllers: [MicroservicesController,RouterMicroServices],
    providers: [NotificationServices],
    imports: [RabbitModule],
  })
  export class MicroServiceModule { }