
export const precalificacionwfContracts: any = {
    StartProcess: (payload: any): any => {
        return {
            "bdmPrecalificacionWfInput": {
                "persona": payload.persona
            },
            "userSocketId": payload.headers.socketId,
            "canalSolicitud": payload.persona?.canalSolicitud ? payload.persona.canalSolicitud : "Portal Corporativo"
        }
    },
    Procesamiento: (payload: any): any => { }
}
