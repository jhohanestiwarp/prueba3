import { Body, Controller, Post, Res } from "@nestjs/common/decorators";
import { DatabaseAccessController } from "./database-access.controller";
import { Response } from 'express';
import { StartActivityDto } from "../dto/activity-stats/start-activity.dto";
import { EndActivityDto } from "../dto/activity-stats/end-activity.dto";
import { StartProcessInstanceDto } from "../dto/activity-stats/start-processinstance.dto";
import { EndProcessInstanceDto } from "../dto/activity-stats/end-processinstance.dto";
import { StartProcessStageDto } from "../dto/activity-stats/start-processstage.dto";


@Controller('/api/v1/Auditory')
export class RouterDatabaseAccess {


    constructor(
        private databaseAccessController: DatabaseAccessController
    ) {
    }

    @Post('/StartActivity/')
    async startActivity(@Res() res: Response, @Body() data: StartActivityDto) {
        const result = await this.databaseAccessController.startActivity(data, res);
        return result;
    }

    @Post('/EndActivity/')
    async endActivity(@Res() res: Response, @Body() data: EndActivityDto ) {
        const result = await this.databaseAccessController.endActivity(data, res);
        return result;
    }

    @Post('/StartProcessInstance/')
    async startProcessInstance(@Res() res: Response, @Body() data: StartProcessInstanceDto ) {
        const result = await this.databaseAccessController.startProcessInstance(data, res);
        return result;
    }

    @Post('/EndProcessInstance')
    async endProcessInstance(@Res() res: Response, @Body() data: EndProcessInstanceDto) {
        const result= await this.databaseAccessController.endProcessInstance(data, res);
        return result;
    }

    @Post('/StartProcessStage')
    async startProcessStage(@Res() res: Response, @Body() data: StartProcessStageDto) {
        const result= await this.databaseAccessController.startProcessStage(data, res);
        return result;
    }

}