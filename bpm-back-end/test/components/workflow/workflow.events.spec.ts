import { events } from '../../../src/components/workflow/workflow.events';

describe('Workflow Events', () => {
    it('should have the expected events to emit', () => {
        const expectedEventsToEmit = {
            resultadoIniciarWorkflow: "SISTEMA_BPM_RESULTADO_INICIAR_WORKFLOW",
            emitirFinalizacionProcesoAprobado: "SISTEMA_BPM_NOTIFICACION_FINALIZACION_WORKFLOW_APROBADO",
            emitirFinalizacionProcesoRechazado: "SISTEMA_BPM_NOTIFICACION_FINALIZACION_WORKFLOW_RECHAZADO",
            emitirInicioWorkflow: "SISTEMA_BPM_INICIO_WORKFLOW",
            emitirResultadoMsTarjetas: "SISTEMA_BPM_NOTIFICACION_RESULTADO_MS_TARJETAS",
            emitirResultadoRechazoMsTarjetas: "SISTEMA_BPM_NOTIFICACION_RECHAZO_MS_TARJETAS",
            emitirResultadoTimeoutMsTarjetas: "SISTEMA_BPM_NOTIFICACION_TIMEOUT_MS_TARJETAS",
            emitirResultadoRechazoMlvMsTarjetas: "SISTEMA_BPM_NOTIFICACION_RECHAZO_MLV_MS_TARJETAS",
            emitirActualizacionEstadoActividad : "SISTEMA_BPM_ACTUALIZACION_ESTADO_ACTIVIDADES",
            finalizarWorkflow: 'SISTEMA_BPM_NOTIFICACION_FINALIZACION'
        };

        expect(events.toEmit).toEqual(expectedEventsToEmit);
    });

    it('should have the expected events to receive', () => {
        const expectedEventsToReceive = {
            iniciarWorkflow: "SISTEMA_BPM_INICIAR_WORKFLOW"
        };

        expect(events.toRecive).toEqual(expectedEventsToReceive);
    });
});
