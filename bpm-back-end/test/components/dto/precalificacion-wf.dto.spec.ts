import { PrecalificacionWfDTO } from '../../../src/components/dto/precalificacion-wf.dto';
import { PersonaWFDTO } from '../../../src/components/dto/persona-wf.dto';

describe('PrecalificacionWfDTO', () => {
  let dto: PrecalificacionWfDTO;

  beforeEach(() => {
    dto = new PrecalificacionWfDTO();
  });

  it('should create an instance', () => {
    expect(dto).toBeDefined();
    expect(dto).toBeInstanceOf(PrecalificacionWfDTO);
  });

  it('should have a persona property', () => {
    expect(dto.persona).toBeUndefined();

    const persona = new PersonaWFDTO();
    dto.persona = persona;

    expect(dto.persona).toBe(persona);
  });
});