export const events = {
    toEmit: {
        emitirInicioPrestamo: 'SISTEMA_BPM_RESULTADO_INICIAR_PRODUCTO',
        finalizarPrestamo: 'SISTEMA_BPM_NOTIFICACION_FINALIZACION',
        emitirCreacionPrestamo: 'SISTEMA_BPM_WF_CREAR_PRESTAMO'
    },
    toRecive: {
        contractSignature: 'SISTEMA_BPM_FIRMA_CONTRATO',
        respuestaCreacionPrestamo: 'SISTEMA_BPM_WF_CREAR_PRESTAMO_RESPONSE',
        respuestaDesembolsoPrestamo: 'SISTEMA_BPM_WF_DESEMBOLSAR_PRESTAMO_RESPONSE',
		respuestaCargosAplicados : 'SISTEMA_BPM_WF_CARGOS_APLICADOS_RESPONSE'
    },
};
