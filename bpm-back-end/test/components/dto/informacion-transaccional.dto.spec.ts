import { InformacionTransaccional } from '../../../src/components/dto/informacion-transaccional.dto';

describe('InformacionTransaccional', () => {
  let informacionTransaccional: InformacionTransaccional;

  beforeEach(() => {
    informacionTransaccional = new InformacionTransaccional();
  });

  it('should create an instance', () => {
    expect(informacionTransaccional).toBeDefined();
  });

  it('should have properties', () => {
    expect(informacionTransaccional.persistenceId_string).toBeUndefined();
    expect(informacionTransaccional.producto).toBeUndefined();
    expect(informacionTransaccional.transaccionalidadEsperada).toBeUndefined();
    expect(informacionTransaccional.canales).toBeUndefined();
    expect(informacionTransaccional.paisOrigen).toBeUndefined();
    expect(informacionTransaccional.paisDestino).toBeUndefined();
  });
});