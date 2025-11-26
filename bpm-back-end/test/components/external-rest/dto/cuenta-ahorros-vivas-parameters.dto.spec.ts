import { IsString, validate } from 'class-validator';
import { CuentaAhorrosVivasParametersDto } from '../../../../src/components/externals-rest/dto/cuenta-ahorros-vivas-parameters.dto';

describe('CuentaAhorrosVivasParametersDto', () => {
  let dto: CuentaAhorrosVivasParametersDto;

  beforeEach(() => {
    dto = new CuentaAhorrosVivasParametersDto();
  });

  it('should be valid when customerId is a string', async () => {
    dto.customerId = '12345';
    const errors = validate(dto);
    expect((await errors).length).toBe(0);
  });

  it('should be invalid when customerId is a number', async () => {
    dto.customerId = 12345 as any;
    const errors = validate(dto);
    expect((await errors).length).toBeGreaterThan(0);
  });
});
