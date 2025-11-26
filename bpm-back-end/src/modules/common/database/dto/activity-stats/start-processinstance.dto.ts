export class StartProcessInstanceDto {
    version: string;
    customerId: number;
    processReference: string;
    processInstanceBPM: number;
    userStart: string;
    agencyCode: string;
    initialStageName: string;
    initialStageSLA: number;
    processInstanceReference: string;
}
