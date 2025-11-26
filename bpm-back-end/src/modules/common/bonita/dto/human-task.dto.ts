export class HumanTask {
    idCliente: number;
    proceso: string;
    numeroSolicitud: string;
    processReference: string;
    caseId: number;
    taskId: number;
    actividadActual: string;
    stageName: string;
    stageSLA: number;
    stageDateStart: Date;
    stageDateEnd: Date;
    asignado: boolean;
    asignadoA: string;
    fechaAsignacion: Date;
    oficial: string;
    sucursal: string;
    processData: any;
}
