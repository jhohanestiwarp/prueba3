import { Module } from "@nestjs/common";
import { HttpModule } from '@nestjs/axios';
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { routerExternalRest } from "./router-external-rest";
import { ExternalRestController } from "./external-rest.controller";
import { ExternalRestService } from "./external-rest.service";
import { LoggerModule } from "../../modules/common/logger/logger.module";
import { AuthModule } from "../../modules/auth/auth.module";

@Module({
    controllers: [ExternalRestController,routerExternalRest],
    providers: [ExternalRestService, ExternalRestController, LoggerModule],
    imports: [BonitaModule, DatabaseModule, RabbitModule, LoggerModule, AuthModule, HttpModule],
  
  })
  export class ExternalRestModule { }