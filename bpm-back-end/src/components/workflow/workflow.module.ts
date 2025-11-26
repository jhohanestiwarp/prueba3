import { Module } from "@nestjs/common";
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { routerWorkflow } from "./router-workflow";
import { WorkflowController } from "./workflow.controller";
import { WorkflowService } from "./workflow.service";

@Module({
    controllers: [WorkflowController,routerWorkflow],
    providers: [WorkflowService,WorkflowController],
    imports: [BonitaModule,DatabaseModule,
       RabbitModule],
  
  })
  export class WorkflowModule { }