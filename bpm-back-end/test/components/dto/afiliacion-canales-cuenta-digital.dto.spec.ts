import { AfiliacionCanalesCuentaDigitalDTO } from '../../../src/components/dto/afiliacion-canales-cuenta-digital.dto';
import { AfiliacionCanalesCuentaDigitalPersonaDTO } from '../../../src/components/afiliacion-canales-cuenta-digital/dto/afiliacion-canales-cuenta-digital-dto';

describe('AfiliacionCanalesCuentaDigitalDTO', () => {
  let dto: AfiliacionCanalesCuentaDigitalDTO;

  beforeEach(() => {
    dto = new AfiliacionCanalesCuentaDigitalDTO();
    dto.persona = new AfiliacionCanalesCuentaDigitalPersonaDTO(); // Initialize persona property
  });

  it('should create an instance', () => {
    expect(dto).toBeDefined();
  });

  it('should have a persona property', () => {
    expect(dto.persona).toBeInstanceOf(AfiliacionCanalesCuentaDigitalPersonaDTO);
  });
});