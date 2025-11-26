export const events = {
    toEmit: {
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
    },
    toRecive: {
        iniciarWorkflow: "SISTEMA_BPM_INICIAR_WORKFLOW",
    },
};