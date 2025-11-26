import { RespuestaCreacionEnT24 } from '../../../../src/components/externals-rest/dto/respuesta-creacion-en-t24.dto';

describe('RespuestaCreacionEnT24', () => {
  let respuesta: RespuestaCreacionEnT24;

  beforeEach(() => {
    respuesta = new RespuestaCreacionEnT24({});
  });

  it('should create an instance', () => {
    expect(respuesta).toBeDefined();
  });

  it('should have success property', () => {
    expect(respuesta.success).toBeUndefined();
    respuesta.success = true;
    expect(respuesta.success).toBe(true);
  });

  it('should have isT24Client property', () => {
    expect(respuesta.isT24Client).toBeUndefined();
    respuesta.isT24Client = false;
    expect(respuesta.isT24Client).toBe(false);
  });

  it('should have existSolicitudDB property', () => {
    expect(respuesta.existSolicitudDB).toBeUndefined();
    respuesta.existSolicitudDB = true;
    expect(respuesta.existSolicitudDB).toBe(true);
  });
});