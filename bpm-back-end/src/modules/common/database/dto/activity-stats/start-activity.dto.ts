export class StartActivityDto {
    processInstanceId: number;
    activityInstanceId: number;
    userExecution: number;
    humanTask: boolean;
    activityName: string;
    activityCatchMessageName: string;
}
