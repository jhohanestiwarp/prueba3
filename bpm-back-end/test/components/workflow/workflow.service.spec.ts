// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';

import "dotenv/config.js";
import { InformacionTransaccional } from "src/components/dto/informacion-transaccional.dto";
import { PersonaWFDTO } from "src/components/dto/persona-wf.dto";
import { RabbitService } from "src/modules/common/rabbit/services/rabbit/rabbit.service";
import { Test, TestingModule } from '@nestjs/testing';
import { ModuleMocker, MockFunctionMetadata } from 'jest-mock';
import { WorkflowService } from "../../../src/components/workflow/workflow.service";
import { BonitaUtilsService } from "../../../src/modules/common/bonita/utils/bonita-utils.service";
import { Logger } from "../../../src/modules/common/logger/services/logger.service";
import { EventManagerMessage } from "@apap/event-decorator-companion";
import { WorkflowEventDto } from "src/components/workflow/dto/workflow-event.dto";
import { BaseEventDTO } from "src/components/workflow/dto/base-event.dto";

const moduleMocker = new ModuleMocker(global);

describe('WorkflowService', () => {
    let service: WorkflowService;
    let logger: jest.Mocked<Logger>;
    let bonitaUtilsService: jest.Mocked<BonitaUtilsService>;
    let rabbitService: jest.Mocked<RabbitService>;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                WorkflowService,
                {
                    provide: Logger,
                    useValue: {
                        printError: jest.fn(),
                        log: jest.fn(),
                        debug: jest.fn()
                    }
                },
                {
                    provide: RabbitService,
                    useValue: {
                        appEventManager: {
                            emitEncrypt: jest.fn()
                        }
                    }
                },
                {
                    provide: BonitaUtilsService,
                    useValue: {
                        startProcess: jest.fn(),
                        executeHumanTask: jest.fn()
                    }
                }
            ],
        }).compile();

        service = module.get<WorkflowService>(WorkflowService);
        logger = module.get(Logger);
        bonitaUtilsService = module.get(BonitaUtilsService);
        rabbitService = module.get(RabbitService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    const persona = {
        idCliente: 123,

        tipoIdentificacion: "string",

        numeroIdentificacion: "string",

        nombres: "string",

        apellidos: "string",

        fechaNacimiento: new Date("1990-06-15"),

        tipoCliente: "string",

        genero: "string",

        nacionalidad: "string",

        oferta: "string"
    }

    const coacreditados: PersonaWFDTO[] = [
        {
            idCliente: 123,

            tipoIdentificacion: "string",

            numeroIdentificacion: "string",

            nombres: "string",

            apellidos: "string",

            fechaNacimiento: new Date("1990-06-15"),

            tipoCliente: "string",

            genero: "string",

            nacionalidad: "string",

            oferta: "string"
        }
    ]

    const informacionesTransaccionales: InformacionTransaccional[] = [
        {
            persistenceId_string: "string",
            producto: "string",
            transaccionalidadEsperada: "string",
            canales: [
                "Canal1",
                "Canal3"
            ],
            paisOrigen: "string",
            paisDestino: "string",
        }
    ]


    // Update test data with proper DTO structure
    const mockValidPerson = {
        id: 123,
        customerType: "CLIENTE",
        documentType: "CEDULA",
        document: "00123456789",
        names: "John",
        lastNames: "Doe",
        birthDate: new Date("1990-06-15"),
        gender: "M",
        nationality: "DOM",
        email: "john@example.com",
        countryOfResidence: "DOM",
        isPep: false,
        hasRelatedPep: false
    };

    const mockValidProduct = {
        id: 1,
        productType: "CREDIT_CARD",
        obligationDays: 30,
        amount: 50000,
        requestedProductId: 1,
        productName: "Visa Classic"
    };

    const mockValidApplication = {
        applicationNumber: "APP123",
        channel: "DIGITAL",
        capturedBy: "SYSTEM",
        managementBranch: 1,
        captureBranch: 1,
        products: [mockValidProduct]
    };

    const mockValidPayload: EventManagerMessage<WorkflowEventDto> = {
        data: {
            person: mockValidPerson,
            application: mockValidApplication,
            headers: {
                wf_meta: {
                    applicationNumber: "APP123",
                    applicationType: "CREDIT_CARD",
                    personId: 123,
                    document: "00123456789",
                    documentType: "CEDULA",
                    branchId: 1
                },
                source: "DIGITAL",
            },
            userIdSucursal: 123,
            userSocketId: '321'
        },
        headers: {
            wf_meta: {
                applicationNumber: "APP123",
                applicationType: "CREDIT_CARD",
                personId: 123,
                document: "00123456789",
                documentType: "CEDULA",
                branchId: 1
            },
            source: "DIGITAL",
            socketId: "asd-123",
            responseAction: "workflow.result"
        },
        token: 'valid-token',
        tokenIsValid: true,
        action: 'mock-action',
        sourceMs: 'mock-source',
        Action: () => mockValidPayload,
        IsPortal: () => mockValidPayload,
        Send: () => mockValidPayload,
        Success: () => mockValidPayload,
        OmitLogs: () => mockValidPayload,
        Fail: () => mockValidPayload
    };


    // Test para método startProcessWorkflow
    describe('startProcessWorkflow', () => {

        // test('should start the workflow process successfully', async () => {
        //     // Mock de datos para el workflow y payload

        //     const workflow = { persona, coacreditados, informacionesTransaccionales };
        //     const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };
        //     const processName = "Workflow";
        //     // Mock de resultado esperado de startProcess
        //     const expectedResult = 'startProcessResult';
        //     // Mock de método startProcess para simular su comportamiento
        //     jest.spyOn(bonitaUtilsServiceMock, 'startProcess').mockResolvedValue(expectedResult);
        //     // Llama a la función que quieres probar
        //     const result = await service.startProcessWorkflow(workflow, payload);
        //     // Comprueba si la función devuelve el resultado esperado
        //     expect(result).toEqual(expectedResult);
        //     // Comprueba si se llamó a startProcess con los argumentos correctos
        //     expect(bonitaUtilsServiceMock.startProcess).toHaveBeenCalledWith({
        //         idCliente: payload.data.idCliente,
        //         persona: workflow.persona,
        //         coacreditados: workflow.coacreditados,
        //         data: {
        //             bdmWorkflowInput: {
        //                 coacreditados: undefined,
        //                 informacionesTransaccionales: undefined,
        //                 persona: {
        //                     idCliente: 123
        //                 }
        //             },
        //             userIdSucursal: "07",
        //             userSocketId: "asdgfsdafccxzc"
        //         },
        //         token: payload.token,
        //         processName: "Workflow",
        //     });

        // });

        // test('should log error if startProcess fails', async () => {
        //     // Mock de datos para el workflow y payload
        //     const workflow = { persona, coacreditados, informacionesTransaccionales };
        //     const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };
        //     // Mock de error para simular un fallo en startProcess
        //     const error = new Error('Something went wrong');
        //     jest.spyOn(bonitaUtilsServiceMock, 'startProcess').mockRejectedValue(error);
        //     // Mock de método printError para comprobar si es llamado
        //     jest.spyOn(loggerMock, 'printError').mockImplementation(() => { });
        //     // Llama a la función que quieres probar
        //     await service.startProcessWorkflow(workflow, payload);
        //     // Comprueba si se llamó a printError con los argumentos correctos
        //     expect(loggerMock.printError).toHaveBeenCalledWith({ source: 'File: workflow.services, Method: startProcessWorkflow', message: error.message });
        // });

        it('should successfully start workflow with valid payload', async () => {
            const expectedResult = { caseId: '123', isNew: true };
            jest.spyOn(bonitaUtilsService, 'startProcess').mockResolvedValue(expectedResult);

            const result = await service.startProcessWorkflow(mockValidPayload);

            expect(result).toEqual(expectedResult);
            expect(bonitaUtilsService.startProcess).toHaveBeenCalledWith(
                expect.objectContaining({
                    idCliente: mockValidPerson.id,
                    persona: expect.objectContaining({
                        idCliente: mockValidPerson.id,
                        tipoIdentificacion: mockValidPerson.documentType,
                        numeroIdentificacion: mockValidPerson.document
                    })
                })
            );
        });

        it('should handle missing optional fields', async () => {
            const payloadWithoutOptionals = {
                ...mockValidPayload,
                data: {
                    ...mockValidPayload.data,
                    data: {
                        person: {
                            ...mockValidPerson,
                            businessActivity: undefined
                        },
                        application: {
                            ...mockValidApplication,
                            seller: undefined,
                            referrer: undefined
                        }
                    }
                },
                Action: () => payloadWithoutOptionals,
                IsPortal: () => payloadWithoutOptionals,
                Send: () => payloadWithoutOptionals,
                Success: () => payloadWithoutOptionals,
                OmitLogs: () => payloadWithoutOptionals,
                Fail: () => payloadWithoutOptionals
            };

            const expectedResult = { caseId: '123', isNew: true };
            jest.spyOn(bonitaUtilsService, 'startProcess').mockResolvedValue(expectedResult);

            const result = await service.startProcessWorkflow(payloadWithoutOptionals);

            expect(result).toEqual(expectedResult);
        });

        it('should handle empty products array', async () => {
            const payloadWithEmptyProducts = {
                ...mockValidPayload,
                data: {
                    ...mockValidPayload.data,
                    application: {
                        ...mockValidApplication,
                        products: []
                    }
                },
                Action: () => payloadWithEmptyProducts,
                IsPortal: () => payloadWithEmptyProducts,
                Send: () => payloadWithEmptyProducts,
                Success: () => payloadWithEmptyProducts,
                OmitLogs: () => payloadWithEmptyProducts,
                Fail: () => payloadWithEmptyProducts
            };

            const expectedResult = { caseId: '123', isNew: true };
            jest.spyOn(bonitaUtilsService, 'startProcess').mockResolvedValue(expectedResult);

            const result = await service.startProcessWorkflow(payloadWithEmptyProducts);

            expect(result).toEqual(expectedResult);
            expect(bonitaUtilsService.startProcess).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({
                        bdmWorkflowInput: expect.objectContaining({
                            informacionesTransaccionales: []
                        })
                    })
                })
            );
        });

        it('should handle async errors properly', async () => {
            const error = new Error('Bonita service error');
            jest.spyOn(bonitaUtilsService, 'startProcess').mockRejectedValue(error);

            await service.startProcessWorkflow(mockValidPayload);

            expect(logger.printError).toHaveBeenCalledWith({
                source: 'File: workflow.services, Method: startProcessWorkflow',
                message: error.message
            });
        });

    });

    //// Test para método execTask

    describe('execTask', () => {
        test('should execute task successfully', async () => {
            // Mock de datos para el payload y el stage
            const payload = { data: 'someData', token: 'tokenValue' };
            const stage = "StartProcess";
            // Mock de método setDataStage para retornar un objeto de datos simulado
            jest.spyOn(service as any, 'setDataStage').mockReturnValue({ result: true });
            // Mock de método setTaskToExecute para retornar una tarea simulada
            jest.spyOn(service as any, 'setTaskToExecute').mockReturnValue({ result: true });
            // Mock de método executeHumanTask para retornar un valor simulado
            jest.spyOn(bonitaUtilsService, 'executeHumanTask').mockResolvedValue('Execution successful');
            // Llama a la función que quieres probar
            const result = await service.execTask(payload, stage);
            // Comprueba si la función devuelve el resultado esperado
            expect(result).toEqual('Execution successful');
            // Comprueba si se llamaron a los métodos necesarios with los argumentos correctos
            expect(service['setDataStage']).toHaveBeenCalledWith(payload, stage);
            expect(service['setTaskToExecute']).toHaveBeenCalledWith(payload, { result: true });
            expect(bonitaUtilsService.executeHumanTask).toHaveBeenCalledWith({ result: true });
        });

        test('should log error if execution fails', async () => {
            // Mock de datos mínimos necesarios para execTask
            const payload = {
                id: 3,
                data: {
                    id: 'fake-id',
                    persona: {
                        idCliente: 123,
                        nombres: 'John',
                        apellidos: 'Doe',
                        fechaNacimiento: new Date('1990-06-15'),
                        genero: 'M',
                        tipoCliente: 'CLIENTE',
                        tipoIdentificacion: 'CEDULA',
                        numeroIdentificacion: '00123456789',
                        correo: 'john@example.com'
                    },
                    coacreditados: [],
                    informacionesTransaccionales: [],
                    application: {
                        id: 3,
                        applicationNumber: 'APP123',
                        channel: 'DIGITAL',
                        products: [{ id: 1, productName: 'Visa Classic', amount: 50000 }]
                    }
                },
                token: 'someToken',
                tokenIsValid: true,
                headers: {
                    socketId: "asdgfsdafccxzc",
                    oferta: "oferta",
                    sessionI: "asdvkcxldsamdcx",
                    userIdSucursal: "07"
                }
            };

            const stage = "StartProcess";

            jest.spyOn(service as any, 'setDataStage').mockImplementation((payload: any, stage: string) => ({
                ...payload,
                stage
            }));

            jest.spyOn(service as any, 'setTaskToExecute').mockImplementation((payload, dataHT) => {
                return { taskId: 'fake-task-id', payload: dataHT }; // lo mínimo que espera executeHumanTask
            });

            jest.spyOn(bonitaUtilsService as any, 'executeHumanTask')
                .mockRejectedValue(new Error('Task execution failed'));

            const loggerSpy = jest.spyOn(logger, 'printError').mockImplementation(() => { });

            await service.execTask(payload, stage);

            expect(loggerSpy).toHaveBeenCalledWith({
                source: "File: workflow.services, Method: execTask",
                message: 'Task execution failed'
            });
        });

    });

    describe('emitirResultadoWorkflow', () => {
        test('should emit notification successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(logger, 'printError');

            // Test
            const result = await service.emitirResultadoWorkflow(payload);

            // Assertions
            expect(result).toEqual(mockedResponse);
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'SISTEMA_BPM_RESULTADO_INICIAR_WORKFLOW');
            expect(loggerSpy).not.toHaveBeenCalled();
        });

        test('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(logger, 'printError');

            // Test
            await service.emitirResultadoWorkflow(payload);

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({ source: "File: workflow.services, Method: emitirResultadoWorkflow", message: mockedError.message });
        });
    });

    describe('enviarNotificacion', () => {
        test('should emit notification successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(logger, 'printError');

            // Test
            const result = await service.enviarNotificacion(payload, "SISTEMA_BPM_RESULTADO_INICIAR_WORKFLOW");

            // Assertions
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'SISTEMA_BPM_RESULTADO_INICIAR_WORKFLOW');
            expect(loggerSpy).not.toHaveBeenCalled();
        });

        test('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(logger, 'printError');

            // Test
            await service.enviarNotificacion(payload, "SISTEMA_BPM_RESULTADO_INICIAR_WORKFLOW");

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({ source: "File: workflow.services, Method: notificacion", message: mockedError.message });
        });
    });

    describe('emitirResultado', () => {
        test('should emit resultado event successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const eventName = 'SOME_EVENT_NAME';
            const header = { headerKey: 'headerValue' };
            const resultado = { resultKey: 'resultValue' };
            const rabbitEmitEncryptSpy = jest.spyOn(rabbitService.appEventManager, 'emitEncrypt').mockResolvedValueOnce(undefined);

            // Test
            await service.emitirResultado(eventName, header, resultado);

            // Assertions
            expect(rabbitEmitEncryptSpy).toHaveBeenCalledWith(
                expect.objectContaining({
                    Action: expect.any(Function),
                    Send: expect.any(Function)
                })
            );
        });

        test('should log error if emitEncrypt throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const eventName = 'SOME_EVENT_NAME';
            const header = { headerKey: 'headerValue' };
            const resultado = { resultKey: 'resultValue' };
            const mockedError = new Error('Test Error');
            jest.spyOn(rabbitService.appEventManager, 'emitEncrypt').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(logger, 'printError');

            // Test
            await service.emitirResultado(eventName, header, resultado);

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({
                source: "File: workflow.services, Method: emitirResultado",
                message: mockedError.message
            });
        });
    });

    describe('emitMessage', () => {
        test('should emit message event successfully', async () => {
            const eventName = 'MESSAGE_EVENT';

            const baseEventDto: BaseEventDTO = {
                headers: {
                    responseAction: 'RESPONSE_ACTION',
                    socketId: 'SOCKET_ID',
                    source: 'SOURCE_SYSTEM',
                    wf_meta: {
                        "applicationNumber": "PR-20250721-0001",
                        "applicationType": "PR",
                        "personId": 101,
                        "document": "00123456789",
                        "documentType": "CC",
                        "branchId": 2
                    }
                },
                data: { message: 'Hello World' }
            };

            const rabbitEmitEncryptSpy = jest
                .spyOn(rabbitService.appEventManager, 'emitEncrypt')
                .mockResolvedValueOnce(undefined);

            await service.emitMessage(baseEventDto, eventName);

            expect(rabbitEmitEncryptSpy).toHaveBeenCalledWith(
                expect.objectContaining({
                    Action: expect.any(Function),
                    Send: expect.any(Function)
                })
            );
        });

        test('should log error if emitEncrypt throws an error', async () => {
            const eventName = 'MESSAGE_EVENT';

            const baseEventDto: BaseEventDTO = {
                headers: {
                    responseAction: 'RESPONSE_ACTION',
                    socketId: 'SOCKET_ID',
                    source: 'SOURCE_SYSTEM',
                    wf_meta: {
                        "applicationNumber": "PR-20250721-0001",
                        "applicationType": "PR",
                        "personId": 101,
                        "document": "00123456789",
                        "documentType": "CC",
                        "branchId": 2
                    }
                },
                data: { message: 'Hello World' }
            };

            const mockedError = new Error('Test Error');

            jest.spyOn(rabbitService.appEventManager, 'emitEncrypt')
                .mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(logger, 'printError');

            await expect(service.emitMessage(baseEventDto, eventName))
                .rejects.toThrow('Test Error');

            expect(loggerSpy).toHaveBeenCalledWith({
                source: "File: workflow.service.ts, Method: emitMessage",
                message: mockedError.message
            });
        });
    });
});