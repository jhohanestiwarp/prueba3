import { ProcessStages } from "../../../entities/process-stages.entity";

export class AddActivityStatsRequest {
    idActivityStat: number;
    processStage: ProcessStages;
    idActivityBPM: number;
    dateStart: Date;
    userExecution: number
}
