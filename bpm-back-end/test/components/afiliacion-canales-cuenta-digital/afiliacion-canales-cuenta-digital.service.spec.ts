// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';


import { Test } from '@nestjs/testing';
import { AfiliacionCanalesCuentaDigitalDTO } from 'src/components/dto/afiliacion-canales-cuenta-digital.dto';
import { PersonaWFDTO } from 'src/components/dto/persona-wf.dto';
import { AfiliacionCanalesCuentaDigitalService } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.service';
import { BonitaUtilsService } from '../../../src/modules/common/bonita/utils/bonita-utils.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';
import { RabbitService } from '../../../src/modules/common/rabbit/services/rabbit/rabbit.service';

// Correctly mock the RabbitService's appEventManager.emitEncrypt function
jest.mock('../../../src/modules/common/rabbit/services/rabbit/rabbit.service', () => ({
    RabbitService: jest.fn().mockImplementation(() => ({
        appEventManager: {
            emitEncrypt: jest.fn(), // Now this will be recognized as a Jest mock function
        },
    })),
}));

jest.mock('../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.contracts', () => ({
    afiliacionCanalesCuentaDigitalContracts: {
        StartProcess: jest.fn().mockReturnValue({
            // Mocked return value based on payload
            "bdmCuentaDigitalInput": {
                "persona": { /* mocked persona object */ }
            },
            "userSocketId": "mockedSocketId",
            "canalSolicitud": "Mocked Channel"
        }),
        Procesamiento: jest.fn(), // You can mock this similarly if used
    }
}));

jest.mock('../../../src/modules/common/bonita/config/bonita-url-catalog.config', () => ({
    bonitaUrlCatalog: {
        get: {
            // Provide mock data as needed
        },
        post: {
            // Provide mock data as needed
        },
        put: {
            // Provide mock data as needed
        },
        process: {
            // Mock only the necessary processes for your tests
            AfiliacionCanalesCuentaDigital: "AfiliacionCanalesCuentaDigitalMock",
            Workflow: "WorkflowMock",
        },
        processesConfig: [
            // Mock as necessary
        ]
    }
}));

jest.mock('../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.contracts', () => ({
    afiliacionCanalesCuentaDigitalContracts: {
        StartProcess: jest.fn().mockReturnValue({
            // Ensure this is what your service expects
        }),
        // Other methods
    }
}));


describe('AfiliacionCanalesCuentaDigitalService', () => {

    const originalEnv = process.env;
    let service: AfiliacionCanalesCuentaDigitalService;
    let mockBonitaUtilsService: jest.Mocked<BonitaUtilsService>;
    let mockLoggerService: jest.Mocked<Logger>;
    let mockRabbitService: jest.Mocked<RabbitService>;

    const personaMock: PersonaWFDTO = {
        idCliente: 0,
        tipoIdentificacion: '',
        numeroIdentificacion: '',
        nombres: '',
        apellidos: '',
        fechaNacimiento: undefined,
        tipoCliente: '',
        genero: '',
        nacionalidad: '',
        oferta: ''
    };

    beforeEach(async () => {
        const moduleRef = await Test.createTestingModule({
            providers: [
                AfiliacionCanalesCuentaDigitalService,
                BonitaUtilsService,
                Logger,
                RabbitService,
            ],
        })
            .overrideProvider(BonitaUtilsService)
            .useValue({
                startProcess: jest.fn().mockResolvedValue('process started'),
                executeHumanTask: jest.fn().mockResolvedValue('task executed')
            })
            .overrideProvider(Logger)
            .useValue({
                printError: jest.fn(),
            })
            .overrideProvider(RabbitService)
            .useValue({
                appEventManager: {
                    emitEncrypt: jest.fn(),
                },
            })
            .compile();

        service = moduleRef.get<AfiliacionCanalesCuentaDigitalService>(AfiliacionCanalesCuentaDigitalService);
        mockBonitaUtilsService = moduleRef.get(BonitaUtilsService);
        mockLoggerService = moduleRef.get(Logger);
        mockRabbitService = moduleRef.get(RabbitService);
    });

    describe('startProcessAfiliacionCanalesCuentaDigital', () => {
        it('should successfully start the process', async () => {
            // Arrange

            const afiliacionCanalesCuentaDigitalDto: AfiliacionCanalesCuentaDigitalDTO = { persona: personaMock };
            const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };
            const expectedResult = 'startProcessResult';

            jest.spyOn(mockBonitaUtilsService, 'startProcess').mockResolvedValue(expectedResult);

            // Act
            const result = await service.startProcessAfiliacionCanalesCuentaDigital(afiliacionCanalesCuentaDigitalDto, payload);

            // Assert
            expect(result).toEqual(expectedResult);
            expect(mockBonitaUtilsService.startProcess).toHaveBeenCalled();
        });

        test('should log error if startProcess fails', async () => {

            const afiliacionCanalesCuentaDigitalDto: AfiliacionCanalesCuentaDigitalDTO = { persona: personaMock };
            const payload = { data: { idCliente: 123 }, token: 'someToken', socketId: "asdgfsdafccxzc", headers: { oferta: "oferta", socketId: "asdgfsdafccxzc", sessionI: "asdvkcxldsamdcx", userIdSucursal: "07" } };
            // Mock de error para simular un fallo en startProcess
            const error = new Error('Something went wrong');
            jest.spyOn(mockBonitaUtilsService, 'startProcess').mockRejectedValue(error);
            // Mock de método printError para comprobar si es llamado
            jest.spyOn(mockLoggerService, 'printError').mockImplementation(() => {

            });
            // Llama a la función que quieres probar
            await service.startProcessAfiliacionCanalesCuentaDigital(afiliacionCanalesCuentaDigitalDto, payload);
            // Comprueba si se llamó a printError con los argumentos correctos
            expect(mockLoggerService.printError).toHaveBeenCalled();
        });
    });

    describe('execTask', () => {
        it('should successfully execute a task', async () => {
            // Arrange
            const payload = { data: 'someData', token: 'tokenValue' };
            const stage = "StartProcess";
            // Mock de método setDataStage para retornar un objeto de datos simulado
            jest.spyOn(service as any, 'setDataStage').mockReturnValue({ result: true });
            // Mock de método setTaskToExecute para retornar una tarea simulada
            jest.spyOn(service as any, 'setTaskToExecute').mockReturnValue({ result: true });
            // Mock de método executeHumanTask para retornar un valor simulado
            jest.spyOn(mockBonitaUtilsService, 'executeHumanTask').mockResolvedValue('Execution successful');

            // Act
            const result = await service.execTask(payload, stage);

            // Assert
            // Comprueba si la función devuelve el resultado esperado
            expect(result).toEqual('Execution successful');
            // Comprueba si se llamaron a los métodos necesarios con los argumentos correctos
            expect(service['setDataStage']).toHaveBeenCalledWith(payload, stage);
            expect(service['setTaskToExecute']).toHaveBeenCalledWith(payload, { result: true });
            expect(mockBonitaUtilsService.executeHumanTask).toHaveBeenCalledWith({ result: true });
        });
        test('should log error if execution fails', async () => {
            // Mock de datos para el payload y el stage

            const payload = { data: 'someData', token: 'tokenValue' };
            const stage = "StartProcess";
            // Mock de error para simular un fallo en executeHumanTask
            const error = new Error('Task execution failed');
            jest.spyOn(mockBonitaUtilsService as any, 'executeHumanTask').mockRejectedValue(error);
            // Mock de método printError para comprobar si es llamado
            const loggerSpy = jest.spyOn(mockLoggerService, 'printError').mockImplementation(() => { });;
            // Llama a la función que quieres probar
            await service.execTask(payload, stage);
            // Comprueba si se llamó a 'printError' con los argumentos correctos
            expect(loggerSpy).toHaveBeenCalled();
        });
    });

    describe('emitirResultadoAfiliacionCanalesCuentaDigital', () => {
        it('should successfully emit precalification result', async () => {
            // Arrange
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(mockLoggerService, 'printError');


            // Act
            const result = await service.emitirResultadoAfiliacionCanalesCuentaDigital(payload);

            // Assert
            expect(result).toEqual(mockedResponse);
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'SISTEMA_BPM_RESULTADO_INICIAR_AFILIACION_CANALES_CUENTA_DIGITAL');
            expect(loggerSpy).not.toHaveBeenCalled();
        });

        test('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(mockLoggerService, 'printError');

            // Test
            await service.emitirResultadoAfiliacionCanalesCuentaDigital(payload);

            // Assertions
            expect(loggerSpy).toHaveBeenCalled();
        });
    });


    describe('enviarNotificacion', () => {
        it('should successfully send a notification', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedResponse = { message: "message received !", say: payload.data };
            const emitEventSuccessSpy = jest.spyOn(service as any, 'emitEventSuccess').mockResolvedValueOnce('first call');
            const loggerSpy = jest.spyOn(mockLoggerService, 'printError');

            // Test
            const result = await service.enviarNotificacion(payload, "SISTEMA_BPM_RESULTADO_INICIAR_AFILIACION_CANALES_CUENTA_DIGITAL");

            // Assertions
            expect(emitEventSuccessSpy).toHaveBeenCalledWith(payload, 'SISTEMA_BPM_RESULTADO_INICIAR_AFILIACION_CANALES_CUENTA_DIGITAL');
            expect(loggerSpy).not.toHaveBeenCalled();
        });
        it('should log error if emitEventSuccess throws an error', async () => {
            // Mock
            const payload = { data: 'test' };
            const mockedError = new Error('Test Error');
            jest.spyOn(service as any, 'emitEventSuccess').mockRejectedValueOnce(mockedError);
            const loggerSpy = jest.spyOn(mockLoggerService, 'printError');

            // Test
            await service.enviarNotificacion(payload, "SISTEMA_BPM_RESULTADO_INICIAR_AFILIACION_CANALES_CUENTA_DIGITAL");

            // Assertions
            expect(loggerSpy).toHaveBeenCalled();

        });

        // ... other tests for error handling
    });

    describe('emitirResultado', () => {
        it('should successfully emit a result', async () => {
            // Arrange
            const eventName = 'eventName'; // Replace with your event name
            const header = {
                data: "wsdfas"
            }; // Replace with your header
            const resultado = {}; // Replace with your result

            (mockRabbitService.appEventManager.emitEncrypt as jest.Mock).mockResolvedValue(undefined);


            // Act
            await service.emitirResultado(eventName, header, resultado);

            // Assert
            expect(mockRabbitService.appEventManager.emitEncrypt).toHaveBeenCalled();
        });

        // ... other tests for error handling
    });
});
