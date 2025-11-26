
export const cuentadigitalContracts: any = {
    StartProcess: (payload: any): any => {
        return {
            "bdmCuentaDigitalInput": {
                "persona": payload.persona
            },
            "userSocketId": payload.headers.socketId,
            "canalSolicitud": payload.persona?.canalSolicitud ? payload.persona.canalSolicitud : "Portal Corporativo"
        }
    }
}
