import { events } from '../../../src/components/precalificacion-wf/precalificacion-wf.events';

describe('precalificacion-wf events', () => {
    it('should have the correct event names to emit', () => {
        expect(events.toEmit.resultadoIniciarPrecalificacionWf).toBe('SISTEMA_BPM_RESULTADO_INICIAR_PRECALIFICACIONWF');
        expect(events.toEmit.emitirResultadoRiesgos).toBe('SISTEMA_BPM_RIESGO_VALIDACION');
        // Uncomment the following line once the notification event is implemented
        // expect(events.toEmit.enviarNotificacion).toBe('CONTACTABILITY_SEND_INTERNAL_NOTIFICATION');
    });

    it('should have the correct event names to receive', () => {
        expect(events.toRecive.iniciarPrecalificacionWf).toBe('SISTEMA_BPM_INICIAR_PRECALIFICACIONWF');
        // Uncomment the following lines once the task and bandeja events are implemented
        // expect(events.toRecive.taskInfoKycMenor).toBe('SISTEMA_BPM_DD_CAPTURA_KYC_MENOR');
        // expect(events.toRecive.casosValidacionLegal).toBe('SISTEMA_BPM_OBTENER_BANDEJA_LEGAL');
    });
});
