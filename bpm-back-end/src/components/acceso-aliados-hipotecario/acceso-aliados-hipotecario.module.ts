import { Module } from '@nestjs/common';
import { BonitaModule } from "../../modules/common/bonita/bonita.module";
import { DatabaseModule } from "../../modules/common/database/database.module";
import { RabbitModule } from "../../modules/common/rabbit/rabbit.module";
import { AccesoAliadosHipotecarioService } from './acceso-aliados-hipotecario.service';
import { AccesoAliadosHipotecarioController } from './acceso-aliados-hipotecario.controller';
import { RouterAccesoAliadosHipotecario } from './router-acceso-aliados-hipotecario';


@Module({
  controllers: [AccesoAliadosHipotecarioController,RouterAccesoAliadosHipotecario],
  providers: [AccesoAliadosHipotecarioService,AccesoAliadosHipotecarioController],
  imports: [BonitaModule,DatabaseModule,
    RabbitModule],
})
export class AccesoAliadosHipotecarioModule {}

