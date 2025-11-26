import { workflowContracts } from '../../../src/components/workflow/workflow.contracts';

describe('workflowContracts', () => {
    it('should return the correct StartProcess contract', () => {
        const payload = {
            data: {
                person: {
                    id: 101,
                    documentType: 'CEDULA',
                    document: '00123456789',
                    names: 'John',
                    lastNames: 'Doe',
                    birthDate: '1995-05-20',
                    customerType: 'CLIENTE',
                    gender: 'M',
                    nationality: 'DO',
                    countryOfResidence: 'Republica Dominicana',
                    isPep: false,
                    hasRelatedPep: false,
                    email: 'john@example.com',
                    businessActivity: '8'
                },
                application: {
                    applicationNumber: 'PR-20250721-0001',
                    channel: 'APP',
                    products: [
                        {
                            id: 1,
                            productType: 'TC',
                            productName: 'MasterCard Clásica',
                            obligationDays: 23,
                            amount: 20000,
                            requestedProductId: 310,
                            requestedBrandId: null,
                            requestedTerm: null,
                            interestRate: null,
                            installmentValue: null,
                            campaignId: null,
                            destinationId: null,
                            referralChannelId: null,
                            clientMotivationId: null,
                            instantIssuance: null
                        },
                        {
                            id: 2,
                            productType: 'PR',
                            productName: 'PRÉSTAMO',
                            obligationDays: 15,
                            amount: 75000,
                            requestedProductId: 206,
                            requestedBrandId: null,
                            requestedTerm: 36,
                            interestRate: 16.25,
                            installmentValue: 2900,
                            campaignId: 2,
                            destinationId: 10,
                            referralChannelId: 3,
                            clientMotivationId: 6,
                            instantIssuance: null
                        }
                    ]
                }
            },
            headers: {
                source: 'abc123',
                wf_meta: {
                    branchId: 7
                }
            },
            userIdSucursal: 123,
            userSocketId: '321'
        };

        const result = workflowContracts.StartProcess(payload);

        expect(result).toEqual({
            bdmWorkflowInput: {
                persona: {
                    idCliente: 101,
                    tipoIdentificacion: 'CEDULA',
                    numeroIdentificacion: '00123456789',
                    nombres: 'John',
                    apellidos: 'Doe',
                    fechaNacimiento: '1995-05-20',
                    tipoCliente: 'CLIENTE',
                    genero: 'M',
                    nacionalidad: 'DO',
                    paisResidencia: 'Republica Dominicana',
                    clienteRealizaTransferenciasInternacionales: false,
                    esPep: false,
                    poseeRelacionadoPep: false,
                    esResidenteEstadounidense: false,
                    correo: 'john@example.com',
                    actividadEconomica: '8'
                },
                coacreditados: [],
                informacionesTransaccionales: [
                    {
                        persistenceId_string: '1',
                        producto: 'MasterCard Clásica',
                        transaccionalidadEsperada: 20000,
                        canales: ['APP'],
                        paisOrigen: 'Republica Dominicana',
                        paisDestino: 'Republica Dominicana'
                    },
                    {
                        persistenceId_string: '1',
                        producto: 'PRÉSTAMO',
                        transaccionalidadEsperada: 75000,
                        canales: ['APP'],
                        paisOrigen: 'Republica Dominicana',
                        paisDestino: 'Republica Dominicana'
                    }
                ],
                application: {
                    applicationNumber: 'PR-20250721-0001',
                    channel: 'APP',
                    products: [
                        {
                            id: 1,
                            productType: 'TC',
                            productName: 'MasterCard Clásica',
                            obligationDays: 23,
                            amount: 20000,
                            requestedProductId: 310,
                            requestedBrandId: null,
                            requestedTerm: null,
                            interestRate: null,
                            installmentValue: null,
                            campaignId: null,
                            destinationId: null,
                            referralChannelId: null,
                            clientMotivationId: null,
                            instantIssuance: null
                        },
                        {
                            id: 2,
                            productType: 'PR',
                            productName: 'PRÉSTAMO',
                            obligationDays: 15,
                            amount: 75000,
                            requestedProductId: 206,
                            requestedBrandId: null,
                            requestedTerm: 36,
                            interestRate: 16.25,
                            installmentValue: 2900,
                            campaignId: 2,
                            destinationId: 10,
                            referralChannelId: 3,
                            clientMotivationId: 6,
                            instantIssuance: null
                        }
                    ]
                }
            },
            userSocketId: 'abc123',
            userIdSucursal: '7'
        });
    });
});