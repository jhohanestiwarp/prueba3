import { validate } from 'class-validator';
import { DatosProductoParametersDto } from '../../../../src/components/externals-rest/dto/datos-producto-parameters.dto';

describe('DatosProductoParametersDto', () => {
  it('should pass validation when caseId is a string', async () => {
    const dto = new DatosProductoParametersDto();
    dto.caseId = '12345';

    const errors = await validate(dto);

    expect(errors.length).toBe(0);
  });

  it('should fail validation when caseId is not a string', async () => {
    const dto = new DatosProductoParametersDto();
    dto.caseId = 12345 as any; // Assigning a number instead of a string

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isString');
  });
});
