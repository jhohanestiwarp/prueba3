import { Module } from "@nestjs/common";
import { DebidaDiligenciaMenoresModule } from "./debida-diligencia-menor/debida-diligencia-menores.module";
import { LegalModule } from "./legal/legal.module";
import activeModules from "./config/components.config";
import { WorkflowModule } from "./workflow/workflow.module";
import { PrecalificacionWfModule } from "./precalificacion-wf/precalificacion-wf.module";
import { ExternalRestModule } from "./externals-rest/externals-rest.module";
import { CuentaDigitalModule } from "./cuenta-digital/cuenta-digital.module";
import { AfiliacionCanalesCuentaDigitalModule } from "./afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.module";
import { DatabaseAccessModule } from "../modules/common/database/database-access/database-access.module";
import { AccesoAliadosHipotecarioModule } from "./acceso-aliados-hipotecario/acceso-aliados-hipotecario.module";
import { AliadosHipotecarioModule } from "./aliados-hipotecario/aliados-hipotecario.module";
import { CreditCardModule } from './credit-card/credit-card.module';
import { LoanModule } from './loan/loan.module';

export function getActiveComponentsModules() {
    const allModules = [
       LegalModule,
       DebidaDiligenciaMenoresModule,
       WorkflowModule,
       PrecalificacionWfModule,
       ExternalRestModule,
       CuentaDigitalModule,
       AfiliacionCanalesCuentaDigitalModule,
       AccesoAliadosHipotecarioModule,
       AliadosHipotecarioModule,
       DatabaseAccessModule,
       CreditCardModule,
       LoanModule,
    ]
    const active = activeModules().activeModules;
    const filtered = allModules.filter(module => active.includes(module.name));
    return filtered;
}

@Module({
    imports:[
        ...getActiveComponentsModules(),
    ],
})
export class ComponentsModule{}