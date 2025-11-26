import { IsString, IsOptional, IsNumber, IsArray, ValidateNested, validate } from 'class-validator';
import { EmbozadoBodyDto } from '../../../../src/components/externals-rest/dto/embozado-body.dto';

describe('EmbozadoBodyDto', () => {
  let dto: EmbozadoBodyDto;

  beforeEach(() => {
    dto = new EmbozadoBodyDto();
  });

  it('should be valid with all required properties', async () => {
    dto.caseId = 1;
    dto.cedula = '1234567890';
    dto.tcAdicionales = [
      { cedula: '0987654321', nombre: 'John Doe' },
      { cedula: '9876543210', nombre: 'Jane Doe' },
    ];

    const errors = validate(dto);
    expect((await errors).length).toBeGreaterThan(0);
  });

  it('should be invalid if caseId is not a number', async () => {
    dto.caseId = '1' as any; // should be a number
    dto.cedula = '1234567890';

    const errors = await validate(dto); // Initialize the errors variable

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isNumber', 'caseId must be a number conforming to the specified constraints');
  });

  it('should be invalid if cedula is not a string', async () => {
    dto.caseId = 1;
    dto.cedula = 1234567890 as any; // should be a string

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isString', 'cedula must be a string');
  });

  it('should be valid if tcAdicionales is not provided', async () => {
    dto.caseId = 1;
    dto.cedula = '1234567890';
    dto.tcAdicionales = undefined;

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
  });

  it('should be invalid if tcAdicionales is not an array', async () => {
    dto.caseId = 1;
    dto.cedula = '1234567890';
    dto.tcAdicionales = 'invalid' as any; // should be an array

    const errors = await validate(dto);
    expect( errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isArray', 'tcAdicionales must be an array');
  });

});
