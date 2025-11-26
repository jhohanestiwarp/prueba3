import { Module } from "@nestjs/common";
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { AfiliacionCanalesCuentaDigitalController } from "./afiliacion-canales-cuenta-digital.controller";
import { AfiliacionCanalesCuentaDigitalService } from "./afiliacion-canales-cuenta-digital.service";
import { RouterAfiliacionCanalesCuentaDigital } from "./router-afiliacion-canales-cuenta-digital";

@Module({
    controllers: [AfiliacionCanalesCuentaDigitalController,RouterAfiliacionCanalesCuentaDigital],
    providers: [AfiliacionCanalesCuentaDigitalService,AfiliacionCanalesCuentaDigitalController],
    imports: [BonitaModule,DatabaseModule,
       RabbitModule],
  
  })
  export class AfiliacionCanalesCuentaDigitalModule { }