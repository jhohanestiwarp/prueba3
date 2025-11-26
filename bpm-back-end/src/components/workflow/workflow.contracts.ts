import { EventManagerMessage } from '@apap/event-decorator-companion';
import { WorkflowEventDto } from './dto/workflow-event.dto';

export const workflowContracts: any = {
    StartProcess: (payload: EventManagerMessage<WorkflowEventDto>): any => {
        return {
            "bdmWorkflowInput": {
                "persona": {
                    "idCliente": payload.data.person.id,
                    "tipoIdentificacion": payload.data.person.documentType,
                    "numeroIdentificacion": payload.data.person.document,
                    "nombres": payload.data.person.names,
                    "apellidos": payload.data.person.lastNames,
                    "fechaNacimiento": payload.data.person.birthDate,
                    "tipoCliente": payload.data.person.customerType,
                    "genero": payload.data.person.gender,
                    "nacionalidad": payload.data.person.nationality,
                    "paisResidencia": payload.data.person.countryOfResidence,
                    "clienteRealizaTransferenciasInternacionales": false, // default value, not provided in the payload
                    "esPep": payload.data.person.isPep,
                    "poseeRelacionadoPep": payload.data.person.hasRelatedPep,
                    "esResidenteEstadounidense": false, // default value, not provided in the payload
                    "correo": payload.data.person.email,
                    "actividadEconomica": payload.data.person.businessActivity,
                },
                "coacreditados": [], // Not implemented in the original code, assuming no coacreditados for now
                "informacionesTransaccionales": payload.data.application.products.map(product => ({
                    persistenceId_string: "1", // default value, not provided in the payload
                    producto: product.productName,
                    transaccionalidadEsperada: product.amount,
                    canales: [payload.data.application.channel],
                    paisOrigen: payload.data.person.countryOfResidence,
                    paisDestino: payload.data.person.countryOfResidence
                })),
                "application": {
                    // For the moment, only obtaining the application number and channel from the payload
                    applicationNumber: payload.data.application.applicationNumber,
                    channel: payload.data.application.channel,
                    products: Array.isArray(payload.data.application.products)
                        ? payload.data.application.products.map(product => ({
                            // Base fields used to create the individual product entries
                            id: product.id,
                            productType: product.productType,
                            productName: product.productName,
                            obligationDays: product.obligationDays,
                            amount: product.amount,
                            requestedProductId: product.requestedProductId,
                            // Optional fields with null checks, because Bonita need to receive all fields, if not the contract will not be created
                            requestedBrandId: product.requestedBrandId || null, // Optional: ID of the requested brand
                            requestedTerm: product.requestedTerm || null, // Optional: Loan term requested by the client
                            interestRate: product.interestRate || null, // Optional: Interest rate applied to the product
                            installmentValue: product.installmentValue || null, // Optional: Value of the monthly installment
                            campaignId: product.campaignId || null, // Optional: Associated campaign ID
                            destinationId: product.destinationId || null, // Optional: Destination of the credit (loan purpose)
                            referralChannelId: product.referralChannelId || null, // Optional: Referral channel through which the client arrived
                            clientMotivationId: product.clientMotivationId || null, // Optional: Motivation that led the client to apply
                            instantIssuance: product.instantIssuance || null, // Optional: Whether the product was instantly issued
                        }))
                        :
                        [],
                },
            },
            "userSocketId": payload.headers?.source || "",
            "userIdSucursal": payload.headers?.wf_meta?.branchId?.toString() || ""
        }
    }
}
