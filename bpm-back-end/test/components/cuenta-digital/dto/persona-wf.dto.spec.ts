import { PersonaWFDTO } from '../../../../src/components/cuenta-digital/dto/persona-wf.dto';

describe('PersonaWFDTO', () => {
    let persona: PersonaWFDTO;

    beforeEach(() => {
        persona = new PersonaWFDTO();
    });

    it('should create an instance', () => {
        expect(persona).toBeTruthy();
    });

    it('should have properties', () => {
        expect(persona.stageName).toBeUndefined();
        expect(persona.idTutor).toBeUndefined();
        expect(persona.idCliente).toBeUndefined();
        expect(persona.tipoIdentificacion).toBeUndefined();
        expect(persona.numeroIdentificacion).toBeUndefined();
        expect(persona.nombres).toBeUndefined();
        expect(persona.apellidos).toBeUndefined();
        expect(persona.fechaNacimiento).toBeUndefined();
        expect(persona.tipoCliente).toBeUndefined();
        expect(persona.genero).toBeUndefined();
        expect(persona.nacionalidad).toBeUndefined();
        expect(persona.canalSolicitud).toBeUndefined();
    });

    it('should set and get properties correctly', () => {
        persona.stageName = 'Test Stage';
        persona.idTutor = '123';
        persona.idCliente = '456';
        persona.tipoIdentificacion = 'ID';
        persona.numeroIdentificacion = '123456789';
        persona.nombres = 'John';
        persona.apellidos = 'Doe';
        persona.fechaNacimiento = new Date('1990-01-01');
        persona.tipoCliente = 'Regular';
        persona.genero = 'Male';
        persona.nacionalidad = 'USA';
        persona.canalSolicitud = 'Online';

        expect(persona.stageName).toEqual('Test Stage');
        expect(persona.idTutor).toEqual('123');
        expect(persona.idCliente).toEqual('456');
        expect(persona.tipoIdentificacion).toEqual('ID');
        expect(persona.numeroIdentificacion).toEqual('123456789');
        expect(persona.nombres).toEqual('John');
        expect(persona.apellidos).toEqual('Doe');
        expect(persona.fechaNacimiento).toEqual(new Date('1990-01-01'));
        expect(persona.tipoCliente).toEqual('Regular');
        expect(persona.genero).toEqual('Male');
        expect(persona.nacionalidad).toEqual('USA');
        expect(persona.canalSolicitud).toEqual('Online');
    });
});
