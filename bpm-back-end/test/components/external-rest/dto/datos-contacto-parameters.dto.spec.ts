import { IsString, validateSync } from 'class-validator';
import { DatosContactoParametersDto } from '../../../../src/components/externals-rest/dto/datos-contacto-parameters.dto';

describe('DatosContactoParametersDto', () => {
  let dto: DatosContactoParametersDto;

  beforeEach(() => {
    dto = new DatosContactoParametersDto();
    dto.documentNumber = '12345';
  });

  it('should be defined', () => {
    expect(dto).toBeDefined();
  });

  it('should have a documentNumber property', () => {
    expect(dto).toHaveProperty('documentNumber');
  });

  it('should validate the documentNumber property as a string', () => {
    const validationErrors = validateSync(dto);
    expect(validationErrors.length).toBe(0);
  });
});
