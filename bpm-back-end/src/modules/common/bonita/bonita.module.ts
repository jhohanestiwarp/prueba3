import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { LoggerModule } from '../logger/logger.module';
import { RabbitModule } from '../rabbit/rabbit.module';
import { BonitaMessageController } from './bonita-message.controller';
import { BonitaMessageService } from './service/bonita-message.service';
import { BonitaService } from './service/bonita.service';
import { BonitaUtilsService } from './utils/bonita-utils.service';


@Module({
    controllers:[BonitaMessageController],
    imports: [ DatabaseModule, RabbitModule,LoggerModule],
    providers: [BonitaService,
        BonitaMessageService, BonitaUtilsService],
    exports: [BonitaService,BonitaMessageService, BonitaUtilsService]    
  })
  export class BonitaModule { }
