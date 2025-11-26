export const events = {
    toEmit: {

        resultTaskInfoKycMenor: "SISTEMA_BPM_TASK_INFO_KYC_RESULTADO_MENOR",
        emitirCapturaKycMenor: "SISTEMA_BPM_NOTIFICACION_CAPTURA_KYC_MENOR",
        emitirResultadoCapturaKycMenor: "SISTEMA_BPM_DD_RESULTADO_CAPTURA_KYC_MENOR",

        resultTaskcapturaDocsClienteMenor: "SISTEMA_BPM_TASK_DOCS_CLIENTE_RESULTADO_MENOR",
        emitirCapturaDocsMenor: "SISTEMA_BPM_NOTIFICACION_CAPTURA_DOCS_MENOR",
        emitirResultadoCapturaDocsMenor: "SISTEMA_BPM_DD_RESULTADO_CAPTURA_DOCUMENTOS_MENOR",

        emitirDebidaDiligenciaMenorAprobada: "EVALUACION_DEBIDA_DILIGENCIA_CLIENTE_APROBADA_MENOR",
        emitirDebidaDiligenciaMenorDenegada: "EVALUACION_DEBIDA_DILIGENCIA_CLIENTE_DENEGADA_MENOR",
        resultadoIniciarDDM: "SISTEMA_BPM_RESULTADO_INICIAR_DD_CLIENTE_MENOR",
        resultadoDDClienteMenor: "SISTEMA_BPM_RESULTADO_DEBIDA_DILIGENCIA_MENOR",

        //Validacion Legal
        emitirValidacionLegal: "SISTEMA_BPM_CAPTURA_VALIDACION_LEGAL",
        emitirCapturaValidacionLegal: "SISTEMA_BPM_NOTIFICACION_VALIDACION_LEGAL",
        emitirResultadoValidacionLegal: "SISTEMA_BPM_RESULTADO_VALIDACION_LEGAL",
        //Notifications
        enviarNotificacion: "CONTACTABILITY_SEND_INTERNAL_NOTIFICATION",
    },
    toRecive: {

        iniciarDDClienteMenor: "SISTEMA_BPM_INICIAR_DD_CLIENTE_MENOR",
        taskInfoKycMenor: "SISTEMA_BPM_DD_CAPTURA_KYC_MENOR",
        taskcapturaDocsClienteMenor: "SISTEMA_BPM_DD_CAPTURA_DOCUMENTOS_MENOR",

        //Validacion Legal
        taskvalidacionLegal: "SISTEMA_BPM_VALIDACION_LEGAL",
        casosValidacionLegal: "SISTEMA_BPM_OBTENER_BANDEJA_LEGAL",
    },
};
