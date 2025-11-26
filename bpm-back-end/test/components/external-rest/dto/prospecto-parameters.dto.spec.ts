import { IsString, IsOptional, validate } from 'class-validator';
import { ProspectoParametersDto } from '../../../../src/components/externals-rest/dto/prospecto-parameters.dto';

describe('ProspectoParametersDto', () => {
  let dto: ProspectoParametersDto;

  beforeEach(() => {
    dto = new ProspectoParametersDto();
  });

  it('should be valid when cedula is a string', async () => {
    dto.cedula = '1234567890';
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be invalid when cedula is not a string', async () => {
    dto.cedula = 1234567890 as any;
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});
