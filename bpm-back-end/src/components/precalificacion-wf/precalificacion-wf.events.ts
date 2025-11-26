export const events = {
    toEmit: {
        resultadoIniciarPrecalificacionWf: "SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF",
        emitirResultadoRiesgos:"SISTEMA_BPM_RIESGO_VALIDACION",
        //Notifications
        //enviarNotificacion: "CONTACTABILITY_SEND_INTERNAL_NOTIFICATION",
    },
    toRecive: {

        iniciarPrecalificacionWf: "SISTEMA_BPM_INICIAR_PRECALIFICACIONWF",

        //EJEMPLO DE UNA TASK A EJECUTAR
        //taskInfoKycMenor: "SISTEMA_BPM_DD_CAPTURA_KYC_MENOR",


        //EJEMPLO PARA SOLICITUD DE BANDEJA
        //casosValidacionLegal: "SISTEMA_BPM_OBTENER_BANDEJA_LEGAL",
    },
};