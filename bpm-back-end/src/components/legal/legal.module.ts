import { Module } from '@nestjs/common';
import { LegalService } from './legal.service';
import { RouterLegal } from './router-legal';
import { LegalController } from './legal.controller';
import { BonitaModule } from '../../modules/common/bonita/bonita.module';
import { RabbitModule } from '../../modules/common/rabbit/rabbit.module';
import { DatabaseModule } from '../../modules/common/database/database.module';

@Module({
  controllers: [LegalController,RouterLegal],
  providers: [LegalService],
  imports: [BonitaModule,
     RabbitModule, DatabaseModule],
})
export class LegalModule { }