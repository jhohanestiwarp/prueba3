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
import { PrecalificacionWfService } from "../../../src/components/precalificacion-wf/precalificacion-wf.service";
import { BonitaUtilsService } from "../../../src/modules/common/bonita/utils/bonita-utils.service";
import { Logger } from "../../../src/modules/common/logger/services/logger.service";

describe('PrecalificacionWfService', () => {
    let service: PrecalificacionWfService;
    let bonitaUtilsServiceMock: jest.Mocked<BonitaUtilsService>;
    let loggerMock: jest.Mocked<Logger>;
    let rabbitServiceMock: jest.Mocked<RabbitService>
    const originalEnv = process.env;

    beforeEach(() => {

        rabbitServiceMock = {
            appEventManager: {
                emitEncrypt: jest.fn()
            }
        } as unknown as jest.Mocked<RabbitService>;

        bonitaUtilsServiceMock = {
            executeHumanTask: jest.fn(),
            startProcess: jest.fn()
        } as unknown as jest.Mocked<BonitaUtilsService>;

        loggerMock = {
            printError: jest.fn()
        } as unknown as jest.Mocked<Logger>;

        service = new PrecalificacionWfService(rabbitServiceMock, bonitaUtilsServiceMock, loggerMock);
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

    // Test para método startProcessPrecalificacionWf
    describe('startProcessPrecalificacionWf', () => {

        test('should start the precalificacionwf process successfully', async () => {
            // Mock de datos para el precalificacionwf y payload

            const precalificacionwf = { persona, coacreditados, informacionesTransaccionales };
            const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };
            const processName = "PrecalificacionWf";
            // Mock de resultado esperado de startProcess
            const expectedResult = 'startProcessResult';
            // Mock de método startProcess para simular su comportamiento
            jest.spyOn(bonitaUtilsServiceMock, 'startProcess').mockResolvedValue(expectedResult);
            // Llama a la función que quieres probar
            const result = await service.startProcessPrecalificacionWf(precalificacionwf, payload);
            // Comprueba si la función devuelve el resultado esperado
            expect(result).toEqual(expectedResult);
            // Comprueba si se llamó a startProcess con los argumentos correctos
            expect(bonitaUtilsServiceMock.startProcess).toHaveBeenCalledWith({
                idCliente: payload.data.idCliente,
                persona: precalificacionwf.persona,
                data: undefined,
                token: payload.token,
                processName: undefined,
            });

        });

        test('should log error if startProcess fails', async () => {
            // Mock de datos para el precalificacionwf y payload
            const precalificacionwf = { persona, coacreditados, informacionesTransaccionales };
            const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };
            // Mock de error para simular un fallo en startProcess
            const error = new Error('Something went wrong');
            jest.spyOn(bonitaUtilsServiceMock, 'startProcess').mockRejectedValue(error);
            // Mock de método printError para comprobar si es llamado
            jest.spyOn(loggerMock, 'printError').mockImplementation(() => { });
            // Llama a la función que quieres probar
            await service.startProcessPrecalificacionWf(precalificacionwf, payload);
            // Comprueba si se llamó a printError con los argumentos correctos
            expect(loggerMock.printError).toHaveBeenCalledWith({ source: 'File: precalificacionwf.services, Method: startProcessPrecalificacionWf', message: error.message });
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
            jest.spyOn(bonitaUtilsServiceMock, 'executeHumanTask').mockResolvedValue('Execution successful');
            // Llama a la función que quieres probar
            const result = await service.execTask(payload, stage);
            // Comprueba si la función devuelve el resultado esperado
            expect(result).toEqual('Execution successful');
            // Comprueba si se llamaron a los métodos necesarios con los argumentos correctos
            expect(service['setDataStage']).toHaveBeenCalledWith(payload, stage);
            expect(service['setTaskToExecute']).toHaveBeenCalledWith(payload, { result: true });
            expect(bonitaUtilsServiceMock.executeHumanTask).toHaveBeenCalledWith({ result: true });
        });

        test('should log error if execution fails', async () => {
            // Mock de datos para el payload y el stage
            const precalificacionwf = { persona, coacreditados, informacionesTransaccionales };
            const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };

            const stage = "StartProcess";
            // Mock de error para simular un fallo en executeHumanTask
            const error = new Error('Task execution failed');
            jest.spyOn(bonitaUtilsServiceMock as any, 'executeHumanTask').mockRejectedValue(error);
            // Mock de método printError para comprobar si es llamado
            const loggerSpy = jest.spyOn(loggerMock, 'printError').mockImplementation(() => { });;
            // Llama a la función que quieres probar
            await service.execTask(payload, stage);
            // Comprueba si se llamó a 'printError' con los argumentos correctos
            expect(loggerSpy).toHaveBeenCalledWith({ source: "File: precalificacionwf.services, Method: execTask", message: error.message });
        });
    });

    describe('emitirResultadoPrecalificacionWf', () => {
        test('should emit notification successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            const result = await service.emitirResultadoPrecalificacionWf(payload);

            // Assertions
            expect(result).toEqual(mockedResponse);
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF');
            expect(loggerSpy).not.toHaveBeenCalled();
        });

        test('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            await service.emitirResultadoPrecalificacionWf(payload);

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({ source: "File: precalificacionwf.services, Method: emitirResultadoPrecalificacionWf", message: mockedError.message });
        });
    });

    describe('enviarNotificacion', () => {
        test('should emit notification successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            const result = await service.enviarNotificacion(payload, "SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF");

            // Assertions
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF');
            expect(loggerSpy).not.toHaveBeenCalled();
        });

        test('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            await service.enviarNotificacion(payload, "SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF");

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({ source: "File: precalificacionwf.services, Method: notificacion", message: mockedError.message });
        });
    });

    describe('emitirResultado', () => {
        test('should emit resultado event successfully', async () => {
            // Mock
            const payload = { data: 'test' };
            const eventName = 'SOME_EVENT_NAME';
            const header = { headerKey: 'headerValue' };
            const resultado = { resultKey: 'resultValue' };
            const rabbitEmitEncryptSpy = jest.spyOn(rabbitServiceMock.appEventManager, 'emitEncrypt').mockResolvedValueOnce(undefined);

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
            jest.spyOn(rabbitServiceMock.appEventManager, 'emitEncrypt').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(loggerMock, 'printError');

            // Test
            await service.emitirResultado(eventName, header, resultado);

            // Assertions
            expect(loggerSpy).toHaveBeenCalledWith({
                source: "File: precalificacionwf.services, Method: emitirResultado",
                message: mockedError.message
            });
        });
    });
});