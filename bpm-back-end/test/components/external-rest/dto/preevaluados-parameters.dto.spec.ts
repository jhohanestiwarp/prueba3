import { validate } from 'class-validator';
import { PreevaluadosParametersDto, ProductDto } from '../../../../src/components/externals-rest/dto/preevaluados-parameters.dto';

describe('PreevaluadosParametersDto', () => {
  let dto: PreevaluadosParametersDto;

  beforeEach(() => {
    dto = new PreevaluadosParametersDto();
    dto.isMultiple = false;
    dto.document = '00111380812';
    dto.products = [
      { name: 'TC', amount: 130000 } as ProductDto
    ];
  });

  it('should be valid when all properties are provided', async () => {
    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be invalid when document is not a string', async () => {
    dto.document = 123 as any;
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should be invalid when isMultiple is not a boolean', async () => {
    dto.isMultiple = 'true' as any;
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('should be invalid when products array is empty', async () => {
    dto.products = [];
    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });
});