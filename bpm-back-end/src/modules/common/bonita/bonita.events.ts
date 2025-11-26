export const events = {
    active: false,
    name:"BONITA",
    request: {
      login: {
        eventMng: "SISTEMA_BPM_BONITA_LOGIN",
      },
    },
    response: {
      loginResponse: {
        eventMng: "SISTEMA_BPM_BONITA_LOGIN_RESPONSE",
      },
    },
    toEmit: {
      resultadoAsignarTareaHumana: "SISTEMA_BPM_RESULTADO_ASIGNAR_TAREA_HUMANA",
  },
  toRecive: {
      asignarTareaHumana: "SISTEMA_BPM_ASIGNAR_TAREA_HUMANA",
      execTareaHumana: "SISTEMA_BPM_EXEC_HUMAN_TASK",

  }
  };
  