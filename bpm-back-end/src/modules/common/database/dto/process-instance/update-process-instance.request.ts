export class UpdateProcessInstanceRequest {
    idProcessInstance: number;
    isActive: boolean;
    dateEnd: Date;
    processCompleted: boolean;
    processResult: string;
}