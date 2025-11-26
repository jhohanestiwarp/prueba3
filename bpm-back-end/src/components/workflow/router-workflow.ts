import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { WorkflowController } from "./workflow.controller";
import { Response } from 'express';
import { EmitTrackingEventDTO } from "./dto/emit-tracking-event.dto";
import { FinishWorkflowDTO } from "./dto/finis-workflow.dto";


@Controller('/api/v1/workflow')
export class routerWorkflow {


    constructor(
        private workflowController: WorkflowController
    ) {
    }

    @Post('/EmitirInicioWorkflow/')
    async emitirInicioWorkflow(@Res() res: Response, @Body() data: any) {
        const result = await this.workflowController.emitirInicioWorkflow(data, res)
        return result;
    }

    @Post('/EmitirResultadoWorkflow/')
    async emitirResultadoWorkflow(@Res() res: Response, @Body() data: any) {
        const result = await this.workflowController.emitirResultadoWorkflow(data, res)
        return result;
    }

    @Post('/EmitirFinalizacionProceso/')
    async emitirFinalizacionProceso(@Res() res: Response, @Body() data: any) {
        const result = await this.workflowController.emitirFinalizacionProceso(data, res)
        return result;
    }

    @Post('/EmitirResultadoMsTarjetas/')
    async emitirResultadoMsTarjetas(@Res() res: Response, @Body() data: any) {
        const result = await this.workflowController.emitirResultadoMsTarjetas(data, res)
        return result;
    }

    @Post('/EmitirActualizacionEstadoActividad/')
    async emitirActualizacionEstadoActividad(@Res() res: Response, @Body() data: EmitTrackingEventDTO) {
        const result = await this.workflowController.emitirActualizacionEstadoActividad(data, res)
        return result
    }

    @Post('/FinalizarWorkflow/')
    async finishWorkflow(@Res() res: Response, @Body() data: FinishWorkflowDTO) {
        const result = await this.workflowController.finishWorkflow(data, res);
        return result;
    }

}