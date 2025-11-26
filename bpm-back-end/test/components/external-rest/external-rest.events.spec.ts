import { events } from '../../../src/components/externals-rest/external-rest.events';

describe('External Rest Events', () => {
    it('should have the "toEmit" property', () => {
        expect(events).toHaveProperty('toEmit');
    });

    it('should have the "toRecive" property', () => {
        expect(events).toHaveProperty('toRecive');
    });

    it('should have the "creacionTarjeta" event in the "toEmit" property', () => {
        expect(events.toEmit).toHaveProperty('creacionTarjeta');
        expect(events.toEmit.creacionTarjeta).toBe('MS_TARJETAS_CREAR_TARJETA');
    });
    

    it('should have the "emitirEstadoSolicitud" event in the "toEmit" property', () => {
        expect(events.toEmit).toHaveProperty('emitirEstadoSolicitud');
        expect(events.toEmit.emitirEstadoSolicitud).toBe('SISTEMA_BPM_ESTADO_SOLICITUD');
    });

    it('should have an empty object in the "toRecive" property', () => {
        expect(events.toRecive).toEqual({});
    });
});