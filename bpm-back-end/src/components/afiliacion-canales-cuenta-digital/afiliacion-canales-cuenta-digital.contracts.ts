
export const afiliacionCanalesCuentaDigitalContracts: any = {
    StartProcess: (payload: any): any => {
        return {
            "bdmCuentaDigitalInput": {
                "persona": payload.persona
            },
            "userSocketId": payload.headers.socketId,
            "userIdSucursal": payload.headers.idSucursal
        }
    }
}
