import { AfiliacionCanalesCuentaDigitalPersonaDTO } from '../../../../src/components/afiliacion-canales-cuenta-digital/dto/afiliacion-canales-cuenta-digital-dto';

describe('AfiliacionCanalesCuentaDigitalPersonaDTO', () => {
    let dto: AfiliacionCanalesCuentaDigitalPersonaDTO;

    beforeEach(() => {
        dto = new AfiliacionCanalesCuentaDigitalPersonaDTO();
        dto.numeroIdentificacion = '123456789';
    });

    it('should create an instance', () => {
        expect(dto).toBeTruthy();
    });

    it('should have a property "numeroIdentificacion"', () => {
        expect(dto.numeroIdentificacion).toBeDefined();
    });

    it('should have a string type for property "numeroIdentificacion"', () => {
        expect(typeof dto.numeroIdentificacion).toBe('string');
    });

});
