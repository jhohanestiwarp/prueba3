import { Module } from "@nestjs/common";
import { ConfigModule, ConfigType } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ActivityMessages, ActivityStats, AgenciesRep, CommentsCreatorHistory, Process, ProcessInstance, ProcessStages, ProcessVersions, RegionRep } from "../entities";
import databaseConfig from "./config/database.config";
import { CommentsCreatorHistoryService } from "./service/comments-creator-history.service";
import { ProcessVersionService } from "./service/process-version.service";
import { ProcessService } from "./service/process.service";
import { ProcessInstanceService } from "./service/process-instance.service";
import { ActivityStageService } from "./service/activity-stage.service";
import { CreateDatabaseProcedureService } from "./service/create-database-procedures.service";
import { DatabaseAccessController } from "./database-access/database-access.controller";
import { DatabaseAccessService } from "./database-access/database-access.service";
import { DatabaseAccessRepository } from "./database-access/database-access.repository";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      useFactory: async (config: ConfigType<typeof databaseConfig>) => {

        return { ...config };
      },
      inject: [databaseConfig.KEY],
    }),
    TypeOrmModule.forFeature([Process,ProcessVersions, RegionRep,AgenciesRep, ProcessInstance,ProcessStages,ActivityStats,ActivityMessages,CommentsCreatorHistory]) ,
  ],
  controllers:[DatabaseAccessController],
  providers:[CommentsCreatorHistoryService,ProcessVersionService,ProcessService,ProcessInstanceService,ActivityStageService,CreateDatabaseProcedureService, DatabaseAccessService, DatabaseAccessRepository],
  exports: [CommentsCreatorHistoryService,ProcessVersionService,ProcessService,ProcessInstanceService,ActivityStageService,CreateDatabaseProcedureService, DatabaseAccessService, DatabaseAccessRepository],
 })
export class DatabaseModule {}
