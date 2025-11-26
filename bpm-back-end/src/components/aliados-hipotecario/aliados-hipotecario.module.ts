import { Module } from '@nestjs/common';
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { AliadosHipotecarioService } from './aliados-hipotecario.service';
import { AliadosHipotecarioController } from './aliados-hipotecario.controller';
import {RouterAliadosHipotecario } from './router-aliados-hipotecario';


@Module({
  controllers: [AliadosHipotecarioController,RouterAliadosHipotecario],
  providers: [AliadosHipotecarioService,AliadosHipotecarioController],
  imports: [BonitaModule,DatabaseModule,
    RabbitModule],
})
export class AliadosHipotecarioModule {}

