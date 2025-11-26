import { ConsultaCreacionEnT24 } from '../../../../src/components/externals-rest/dto/consulta-creacion-en-t24.dto';

describe('ConsultaCreacionEnT24', () => {
    let consulta: ConsultaCreacionEnT24;

    beforeEach(() => {
        consulta = new ConsultaCreacionEnT24();
    });

    it('should create an instance', () => {
        expect(consulta).toBeDefined();
    });

    it('should have cedula property', () => {
        expect(consulta.cedula).toBeUndefined();
        consulta.cedula = '1234567890';
        expect(consulta.cedula).toBe('1234567890');
    });

    it('should have caseId property', () => {
        expect(consulta.caseId).toBeUndefined();
        consulta.caseId = 1;
        expect(consulta.caseId).toBe(1);
    });
});