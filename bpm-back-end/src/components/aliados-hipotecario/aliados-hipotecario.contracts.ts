
export const aliadosHipotecarioContracts: any = {
    StartProcessSimple: (payload: any): any => {
        return {
            "bmdAliadosHipotecariosInput": {
                "montoPrestamo": payload.data.montoPrestamo,
                "intencionPrestamo": payload.data.intencionPrestamo,
                "tipoContacto": payload.data.tipoContacto,
                "numeroContacto": payload.data.numeroContacto,
                "correoElectronico": payload.data.correoElectronico,
                "fechaEstimadaEntrega": payload.data.fechaEstimadaEntrega,
                "entregaLista": payload.data.entregaLista,
                "comentario": payload.data.comentario,
                "asignarSolicitudCliente": payload.data.asignarSolicitudCliente,
                "solicitarAutorizacion": payload.data.solicitarAutorizacion,
                "precioVentaInmueble": payload.data.precioVentaInmueble,
                "idCliente": payload.data.idCliente,
                "numeroIdentificacion": payload.data.numeroIdentificacion,
                "tipoCedula": payload.data.tipoCedula,
                "fechaNacimiento": payload.data.fechaNacimiento,
                "type": payload.data.type,
            },
            "userSocketId": payload.headers.socketId,
            "userIdSucursal": payload.headers.userIdSucursal
        }
    },
    StartProcessPrecalificar: (payload: any): any => {
        return {
            "bmdAliadosHipotecariosInput": {
                "montoR": payload.data.montoR,
                "montoSolicitado": payload.data.montoSolicitado,
                "destinoDelCredito": payload.data.destinoDelCredito,
                "cancelaraPrestamo": payload.data.cancelaraPrestamo,
                "plazoSolicitado": payload.data.plazoSolicitado,
                "propositoDelCredito": payload.data.propositoDelCredito,
                "valorTasacion": payload.data.valorTasacion,
                "tipoProducto": payload.data.tipoProducto,
                "valueProducto": payload.data.valueProducto,
                "type": payload.data.type,
                "solicitante": payload.data.solicitante,
            },
            "userSocketId": payload.headers.socketId,
            "userIdSucursal": payload.headers.userIdSucursal
        }
    },
    AutorizacionOTP: (payload: any): any => {
        return {}
    },
    BandejaSolicitud: (payload: any): any => {
        return {
            "estado": payload.data.estado,
            "comentario": payload.data.comentario
        }
    }
}
