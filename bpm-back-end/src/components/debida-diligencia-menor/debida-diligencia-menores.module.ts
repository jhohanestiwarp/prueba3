import { Module } from '@nestjs/common';
import { DebidaDiligenciaMenoresService } from './debida-diligencia-menores.service';
import { DebidaDiligenciaMenoresController } from './debida-diligencia-menor.controller';
import { BonitaModule } from '../../modules/common/bonita/bonita.module';
import { RabbitModule } from '../../modules/common/rabbit/rabbit.module';
import { DatabaseModule } from '../../modules/common/database/database.module';
import { RouterDDM } from './router-ddm';




@Module({
  controllers: [DebidaDiligenciaMenoresController,RouterDDM],
  providers: [DebidaDiligenciaMenoresService,DebidaDiligenciaMenoresController],
  imports: [BonitaModule,DatabaseModule,
     RabbitModule],

})
export class DebidaDiligenciaMenoresModule { }