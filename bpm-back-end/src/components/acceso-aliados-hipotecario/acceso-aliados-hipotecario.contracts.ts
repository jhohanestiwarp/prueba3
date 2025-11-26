
export const accesoAliadosHipotecarioContracts: any = {
    StartProcess: (payload: any): any => {
        return {
            "bdmDebidaDiligenciaInput": {
                "tipoIdentificacion": payload.data.tipoIdentificacion,
                "numeroIdentificacion": payload.data.numeroIdentificacion,
                "nombres": payload.data.nombres ,
                "apellidos": payload.data.apellidos ,
                "genero": payload.data.genero ,
                "fechaNacimiento": payload.data.fechaNacimiento,
                "nacionalidad": payload.data.nacionalidad,
                "idCliente": payload.data.idCliente                             
            },
            "userSocketId": payload.headers.socketId,
            "userIdSucursal" : payload.headers.userIdSucursal
            
            
        }
    },
    Procesamiento: (payload: any): any => { }
}
