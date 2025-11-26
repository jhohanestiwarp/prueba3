export const bonitaUrlCatalog: any = {
    get: {
        method: "get",
        users: {
            userData: "API/system/session/unusedId",
            userFederationData: "/API/identity/user?f=userName=:userName"
        },process: {
            processList: "API/bpm/process?c=5000",
            processParameter: "API/bpm/processParameter?p=0&c=10&o=name%20ASC&f=process_id%3d:processId"
        },
        tasks: {
            humanTaskInfo: "API/bpm/humanTask/:taskId?d=processId&d=executedBy&d=rootContainerId&d=assigned_id&d=executedBySubstitute&d=parentTaskId",
            humanTasksByUser: "API/bpm/humanTask?c=500&d=rootContainerId&f=state%3Dready&f=user_id%3D:userId&d=assigned_id",
            humanTasksByAssigned: "API/bpm/humanTask?c=500&d=rootContainerId&f=state%3Dready&f=assigned_id%3D:userId&d=assigned_id",
            humanTasksAll: "API/bpm/humanTask?p=:page&c=5000&o=dueDate%20DESC&f=state%3dready&d=rootContainerId&d=assigned_id&d=processId",
            humanTasksByName: "API/bpm/userTask?p=:page&c=5000&f=name%3d:name&o=dueDate%20DESC&f=state%3dready&d=rootContainerId&d=assigned_id&d=processId"
        },
        cases: {
            caseInfo: "API/bpm/case/:caseId",
            casesAllByUser: "API/bpm/case?f=started_by%3D:userId",
            caseComments: "API/bpm/comment?p=0&c=500&o=postDate%20DESC&f=processInstanceId%3d:processInstance&d=userId",
            caseVariables: "/API/bpm/caseVariable?p=0&c=500&f=case_id%3d:processInstance",
            caseStorages: "API/bpm/case/:caseId/context"
        }

    },
    post: {
        method: "post",
        login: "loginservice",
        instantiateProcess: "API/bpm/process/:processId/instantiation?user=:userId",
        execUserTask: "API/bpm/userTask/:idTask/execution?user=:userId",
        sendMessage: "API/bpm/message",
        addComment: "API/bpm/comment?user=:userId"
    },
    put: {
        method: "put",
        assignHumanTasks: "API/bpm/humanTask/:taskId",
        processParameter: "API/bpm/processParameter/:processId/:name"
    },
    process: {
        DebidaDiligencia: "DebidaDiligenciaClientes",
        CumplimientoRegulatorio: "CumplimientoRegulatorioPF",
        CuentaAhorros: "CuentasAhorro",
        ExcepcionTasas: "CambioTasa",
        ReprecioEmpresa: "ReprecioEmpresa",
        ReprecioPersona: "ReprecioPersona",
        OnBoardingDigital: "OnBoardingDigital",
        PrestamoHipotecarioDigital: "PrestamoHipotecarioDigital",
        AccesoAliadosHipotecario: "AccesoAliadosHipotecario",
        AliadosHipotecario: "AliadosHipotecarios",
        ConsultaMotorDecisiones: "ConsultaMotorDecisiones",
        DebidaDiligenciaMenores: "DebidaDiligenciaMenores",
        LegalValidacionPersonaFisica: "LegalValidacionPersonaFisica",
        FabricaCredito: "FabricaCredito",
        Formalizacion: "Formalizacion",
        FormalizacionAprobacion: "FormalizacionAprobacion",
        Valuaciones: "Valuaciones",
        RevisionLegal: "RevisionLegal",
        PrestamoPyme: "PrestamoPyme",
        Precalificacion: "Precalificacion",
        Workflow: "Workflow",
        PrecalificacionWF: "PrecalificacionWF",
        AfiliacionCanalesCuentaDigital: "AfiliacionCanalesCuentaDigital",
        EvaluacionCoacreditados: "EvaluacionCoacreditados",
        CumplimientoRegulatorioWF: "CumplimientoRegulatorioWF",
        SubDebidaDiligenciaClientes: "SubDebidaDiligenciaClientes",
        GestionEmbozadoDistribucion: "GestionEmbozadoDistribucion",
        TarjetaCredito: "TarjetaCredito",
        PrestamoConsumo: "PrestamoConsumo"

    },
    processesConfig: [
        {
            ProcessName: "DebidaDiligenciaClientes",
            ProcessPrefix: "DD",
            ProcessStages: {
                DebidaDiligenciaInicio: "Evaluaciones Antes KYC",
                DebidaDiligenciaCumplimiento: "Evaluacion Cumplimiento",
                DebidaDiligenciaKYC: "Captura Info KYC"
            }
        },
        {
            ProcessName: "CumplimientoRegulatorioPF",
            ProcessPrefix: "CR",
            ProcessStages: {
            }
        },
        {
            ProcessName: "CuentasAhorro",
            ProcessPrefix: "CA",
            ProcessStages: {
            }
        },
        {
            ProcessName: "CambioTasa",
            ProcessPrefix: "CT",
            ProcessStages: {
            }
        },
        {
            ProcessName: "ReprecioEmpresa",
            ProcessPrefix: "RPE",
            ProcessStages: {
            }
        },
        {
            ProcessName: "ReprecioPersona",
            ProcessPrefix: "RPP",
            ProcessStages: {
            }
        },
        {
            ProcessName: "OnBoardingDigital",
            ProcessPrefix: "OBD",
            ProcessStages: {
                OnboardingDigitalInicio: "Pre-evaluacion"
            }
        },
        {
            ProcessName: "PrestamoHipotecarioDigital",
            ProcessPrefix: "DCH",
            ProcessStages: {
                PrestamoHipotecarioInicio: "Precalificacion",
                PrestamoHipotecarioCMD: "Consulta Motor Decisiones",
                PrestamoHipotecarioBandejaSolicitudes: "Bandeja Solicitudes",
                PrestamoHipotecarioBandejaFormalizacion: "Bandeja Formalizacion",
                PrestamoHipotecarioBandejaFormalizacionAprobacion: "Bandeja Formalizacion Aprobacion",
                PrestamoHipotecarioBandejaGestionRechazos: "Bandeja de Rechazos"
            }
        },
        {
            ProcessName: "AccesoAliadosHipotecario",
            ProcessPrefix: "AAH",
            ProcessStages: {
               
            }
        },
        
        {
            ProcessName: "AliadosHipotecarios",
            ProcessPrefix: "MAH",
            ProcessStages: {
               AliadosHipotecarioBandejaSolicitudStage: "Bandeja Solicitudes Aliados"
            }
        },
        {
            ProcessName: "ConsultaMotorDecisiones",
            ProcessPrefix: "",
            ProcessStages: {
            }
        },
        {
            ProcessName: "DebidaDiligenciaMenores",
            ProcessPrefix: "DDM",
            ProcessStages: {
                DebidaDiligenciaInicio: "Inicio Evaluacion Menor",
                ValidacionLegalStage: "Evaluacion Legal"

            }
        },
        {
            ProcessName: "LegalValidacionPersonaFisica",
            ProcessPrefix: "",
            ProcessStages: {


            }
        },
        {
            ProcessName: "PrestamoPyme",
            ProcessPrefix: "PP",
            ProcessStages: {
                Precalificacion: 'Precalificacion'
            }
        },
        {
            ProcessName: "Workflow",
            ProcessPrefix: "WF",
            ProcessStages: {
            }
        },
        {
            ProcessName: "PrecalificacionWF",
            ProcessPrefix: "PWF",
            ProcessStages: {
            }
        },
        {
            ProcessName: "AfiliacionCanalesCuentaDigital",
            ProcessPrefix: "ACD",
            ProcessStages: {
            }
        },
        {
            ProcessName: "EvaluacionCoacreditados",
            ProcessPrefix: "EC",
            ProcessStages: {
            }
        },
        {
            ProcessName: "CumplimientoRegulatorioWF",
            ProcessPrefix: "CRW",
            ProcessStages: {
            }
        },
        {
            ProcessName: "SubDebidaDiligenciaClientes",
            ProcessPrefix: "SDD",
            ProcessStages: {
            }
        },
        {
            ProcessName: "GestionEmbozadoDistribucion",
            ProcessPrefix: "GED",
            ProcessStages: {
            }
        },
        {
            ProcessName: "TarjetaCredito",
            ProcessPrefix: "TC",
            ProcessStages: {
            }
        },
        {
            ProcessName: "PrestamoConsumo",
            ProcessPrefix: "PR",
            ProcessStages: {
            }
        }


    ]
}


