import { Module } from "@nestjs/common";
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { CuentaDigitalController } from "./cuenta-digital.controller";
import { CuentaDigitalService } from "./cuenta-digital.service";
import { RouterCuentaDigital } from "./router-cuenta-digital";

@Module({
    controllers: [CuentaDigitalController,RouterCuentaDigital],
    providers: [CuentaDigitalService,CuentaDigitalController],
    imports: [BonitaModule,DatabaseModule,
       RabbitModule],
  
  })
  export class CuentaDigitalModule { }