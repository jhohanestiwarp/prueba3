import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from '../../../../src/modules/common/logger/services/logger.service';
import { ConfigModule } from '@nestjs/config';
import loggerConfig from '../../../../src/modules/common/logger/config/logger.config';
import { AppLogger } from '@apap/logger';

jest.mock('@apap/logger', () => ({
  AppLogger: jest.fn().mockImplementation(() => ({
    logInfo: jest.fn(),
    logError: jest.fn(),
    logWarn: jest.fn(),
    logDebug: jest.fn(),
  })),
}));

describe('LoggerService', () => {
  let service: Logger;
  let appLoggerMock: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forFeature(loggerConfig)],
      providers: [Logger],
    }).compile();

    service = await module.resolve(Logger);
    // Accede al mock de AppLogger
    appLoggerMock = (service as any).logger;
    service.setDetails({ serviceName: 'test', description: 'desc' });
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('log should call logInfo with string', () => {
    service.log('mensaje info');
    expect(appLoggerMock.logInfo).toBeCalledTimes(1);
  });

  it('log should call logInfo with LoggerFunc', () => {
    service.log(model => model.Message('callback info'));
    expect(appLoggerMock.logInfo).toBeCalledTimes(1);
  });

  it('error should call logError with string', () => {
    service.error('mensaje error');
    expect(appLoggerMock.logError).toBeCalledTimes(1);
  });

  it('error should call logError with LoggerFunc', () => {
    service.error(model => model.Error('callback error'));
    expect(appLoggerMock.logError).toBeCalledTimes(1);
  });

  it('warn should call logWarn with string', () => {
    service.warn('mensaje warn');
    expect(appLoggerMock.logWarn).toBeCalledTimes(1);
  });

  it('warn should call logWarn with LoggerFunc', () => {
    service.warn(model => model.Message('callback warn'));
    expect(appLoggerMock.logWarn).toBeCalledTimes(1);
  });

  it('debug should call logDebug with string', () => {
    service.debug?.('mensaje debug');
    expect(appLoggerMock.logDebug).toBeCalledTimes(1);
  });

  it('debug should call logDebug with LoggerFunc', () => {
    service.debug?.(model => model.Message('callback debug'));
    expect(appLoggerMock.logDebug).toBeCalledTimes(1);
  });

  it('printError should call logError with formatted message', () => {
    service.printError({ source: 'test', message: 'fail' });
    expect(appLoggerMock.logError).toBeCalledWith(
      expect.stringContaining(':( Ha ocurrido un error en TEST, detalles a continuación: fail')
    );
  });

  it('setDetails should update model', () => {
    service.setDetails({ serviceName: 'nuevo', description: 'nuevo desc' });
    expect(service.model).toBeDefined();
    expect(service.model.serviceName).toBe('nuevo');
  });

  it('setParams should update model', () => {
    service.setParams(model => model.Message('param message'));
    expect(service.model).toBeDefined();
    expect(service.model.message).toBe('param message');
  });
});
  