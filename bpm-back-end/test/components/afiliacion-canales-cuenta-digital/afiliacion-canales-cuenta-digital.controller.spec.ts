// Define las variables de entorno antes de importar cualquier cosa
process.env.APP_NAME = 'mockAppName';
process.env.APP_VERSION = '1.0.0';
process.env.APP_DESCRIPTION = 'mockDescription';
process.env.APP_MODE = 'test';
process.env.APP_INSIGHTS_ID = 'f1466292-f5f7-4692-ac79-6d9ae5c75f63';


import { EventManagerMessage } from '@apap/event-decorator-companion';
import { AfiliacionCanalesCuentaDigitalController } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.controller';
import { events } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.events';
import { AfiliacionCanalesCuentaDigitalService } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.service';
import { IniciarDDMDto } from '../../../src/components/debida-diligencia-menor/dto/iniciar-debida-diligencia-menores.dto';
import { BonitaMessageService } from '../../../src/modules/common/bonita/service/bonita-message.service';
import { Logger } from '../../../src/modules/common/logger/services/logger.service';

jest.mock('../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.service');
jest.mock('../../../src/modules/common/bonita/service/bonita-message.service');
jest.mock('../../../src/modules/common/logger/services/logger.service', () => {
  return {
    Logger: jest.fn().mockImplementation(() => ({
      validateMissingKeys: jest.fn(),
    })),
  };
});

describe('AfiliacionCanalesCuentaDigitalController', () => {

  const originalEnv = process.env;
  let controller: AfiliacionCanalesCuentaDigitalController;
  let service: AfiliacionCanalesCuentaDigitalService;
  let bonitaMessageServiceMock: BonitaMessageService;
  let loggerMock: jest.Mocked<Logger>;

  beforeEach(async () => {

    bonitaMessageServiceMock = {
      sendMessage: jest.fn(),
    } as unknown as jest.Mocked<BonitaMessageService>;


    loggerMock = {
      printError: jest.fn(),
      printLog: jest.fn(),
      printInfo: jest.fn(),
      printWarning: jest.fn(),
      setDetails: jest.fn(),
      log: jest.fn(),
    } as unknown as jest.Mocked<Logger>;

    service = {
      startProcessAfiliacionCanalesCuentaDigital: jest.fn(),
      execTask: jest.fn(),
      emitirResultado: jest.fn(),
    } as unknown as jest.Mocked<AfiliacionCanalesCuentaDigitalService>;


    controller = new AfiliacionCanalesCuentaDigitalController(loggerMock, service, bonitaMessageServiceMock);

  });

  afterEach(() => {
    // Restaurar el estado original de las variables de entorno
    process.env = originalEnv;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getIniciarAfiliacionCanalesCuentaDigital', () => {
    it('should call startProcess with correct payload', async () => {
      const payload = { data: new IniciarDDMDto(), tokenIsValid: true } as EventManagerMessage<IniciarDDMDto>;
      const emitirResultadoSpy = jest.spyOn(controller, 'startProcess')
      await controller.getIniciarAfiliacionCanalesCuentaDigital(payload);
      expect(emitirResultadoSpy).toHaveBeenCalledWith(payload);
    });
  });

  describe('startProcess', () => {
    it('should handle valid token', async () => {
      const payload = { data: {}, tokenIsValid: true, headers: {} };
      const result = { isNew: true };
      jest.spyOn(service, 'startProcessAfiliacionCanalesCuentaDigital').mockResolvedValue(result);
      jest.spyOn(service, 'emitirResultado').mockImplementation(async () => { });
      const logSpy = jest.spyOn(loggerMock, 'log').mockImplementation(() => { });

      await controller.startProcess(payload);

      expect(service.startProcessAfiliacionCanalesCuentaDigital).toHaveBeenCalledWith(payload.data, payload);
      expect(service.emitirResultado).toHaveBeenCalledWith(events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital, payload.headers, expect.any(Object));

    });

    it('should handle invalid token', async () => {
      const payload = { data: {}, tokenIsValid: false, headers: {} };
      jest.spyOn(service, 'emitirResultado').mockImplementation(async () => { });

      await controller.startProcess(payload);

      expect(service.emitirResultado).toHaveBeenCalledWith(events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital, payload.headers, expect.any(Object));

    });

    it('should handle error', async () => {
      const payload = { data: {}, tokenIsValid: true, headers: {} };
      jest.spyOn(service, 'startProcessAfiliacionCanalesCuentaDigital').mockRejectedValue(new Error('Test Error'));
      jest.spyOn(service, 'emitirResultado').mockImplementation(async () => { });
      const errorSpy = jest.spyOn(loggerMock, 'printError').mockImplementation(() => { });

      await controller.startProcess(payload);

      expect(service.emitirResultado).toHaveBeenCalledWith(events.toEmit.resultadoIniciarAfiliacionCanalesCuentaDigital, payload.headers, expect.any(Object));
      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('execTask', () => {
    it('should handle valid token', async () => {
      const payload = { data: {}, tokenIsValid: true, headers: {} };
      const result = {};
      jest.spyOn(service, 'execTask').mockResolvedValue(result);
      jest.spyOn(service, 'emitirResultado').mockImplementation(async () => { });

      await controller.execTask(payload, 'EtapaAfiliacionCanalesCuentaDigital', 'EVENT_NAME');

      expect(service.execTask).toHaveBeenCalledWith(payload, 'EtapaAfiliacionCanalesCuentaDigital');
    });

    it('should handle error', async () => {
      const payload = { data: {}, tokenIsValid: true, headers: {} };
      jest.spyOn(service, 'execTask').mockRejectedValue(new Error('Test Error'));
      jest.spyOn(service, 'emitirResultado').mockImplementation(async () => { });
      const errorSpy = jest.spyOn(loggerMock, 'printError').mockImplementation(() => { });

      await controller.execTask(payload, 'EtapaAfiliacionCanalesCuentaDigital', 'EVENT_NAME');
      expect(errorSpy).toHaveBeenCalled();
    });
  });
});