import { PersonaWFDTO } from '../../../src/components/dto/persona-wf.dto';

describe('PersonaWFDTO', () => {
  let persona: PersonaWFDTO;

  beforeEach(() => {
    persona = new PersonaWFDTO();
  });

  it('should create an instance', () => {
    expect(persona).toBeDefined();
  });

  it('should have properties', () => {
    expect(persona.idCliente).toBeUndefined();
    expect(persona.tipoIdentificacion).toBeUndefined();
    expect(persona.numeroIdentificacion).toBeUndefined();
    expect(persona.nombres).toBeUndefined();
    expect(persona.apellidos).toBeUndefined();
    expect(persona.fechaNacimiento).toBeUndefined();
    expect(persona.tipoCliente).toBeUndefined();
    expect(persona.genero).toBeUndefined();
    expect(persona.nacionalidad).toBeUndefined();
    expect(persona.oferta).toBeUndefined();
  });
});