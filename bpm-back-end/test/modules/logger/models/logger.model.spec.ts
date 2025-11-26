import { LoggerModel } from '../../../../src/modules/common/logger/models/logger.model';

describe('unit tests of models', () => {
  test('logger tests', () => {
    const log = LoggerModel.instance({ serviceName: '' });
    expect(log).toBeInstanceOf(LoggerModel);
  });
});
