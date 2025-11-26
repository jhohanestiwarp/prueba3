import { Module } from "@nestjs/common";
import { DatabaseAccessController } from "./database-access.controller";
import { DatabaseAccessService } from "./database-access.service";
import { RouterDatabaseAccess } from "./router-database-access";
import { RabbitModule } from "../../rabbit/rabbit.module";
import { LoggerModule } from "../../logger/logger.module";
import { DatabaseModule } from "../database.module";
import { BonitaModule } from "../../bonita/bonita.module";

@Module({
    controllers: [DatabaseAccessController,RouterDatabaseAccess],
    providers: [DatabaseAccessService, DatabaseAccessController],
    imports: [BonitaModule, DatabaseModule, RabbitModule, LoggerModule],
  
  })
  export class DatabaseAccessModule { }