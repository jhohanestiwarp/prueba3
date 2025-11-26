import { events } from '../../../src/components/cuenta-digital/cuenta-digital.events';

describe('Cuenta Digital Events', () => {
    it('should have the enviarNotificacion event', () => {
        expect(events.toEmit.enviarNotificacion).toBe("CONTACTABILITY_SEND_EXTERNAL_NOTIFICATION");
    });

    it('should have the iniciarCuentaDigital event', () => {
        expect(events.toRecive.iniciarCuentaDigital).toBe("SISTEMA_BPM_INICIAR_CUENTADIGITAL");
    });
});