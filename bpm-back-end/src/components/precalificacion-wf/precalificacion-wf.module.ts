import { Module } from "@nestjs/common";
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { routerPrecalificacionWf } from "./router-precalificacion-wf";
import { PrecalificacionWfController } from "./precalificacion-wf.controller";
import { PrecalificacionWfService } from "./precalificacion-wf.service";

@Module({
    controllers: [PrecalificacionWfController,routerPrecalificacionWf],
    providers: [PrecalificacionWfService,PrecalificacionWfController],
    imports: [BonitaModule,DatabaseModule,
       RabbitModule],
  
  })
  export class PrecalificacionWfModule { }