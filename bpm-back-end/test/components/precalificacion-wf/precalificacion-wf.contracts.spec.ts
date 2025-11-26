import { precalificacionwfContracts } from '../../../src/components/precalificacion-wf/precalificacion-wf.contracts';

describe('precalificacionwfContracts', () => {
    describe('StartProcess', () => {
        it('should return the expected object with persona and default canalSolicitud', () => {
            const payload = {
                persona: {
                    name: 'John Doe',
                    age: 30,
                    canalSolicitud: 'Mobile App'
                },
                headers: {
                    socketId: 'abc123'
                }
            };

            const result = precalificacionwfContracts.StartProcess(payload);

            expect(result).toEqual({
                bdmPrecalificacionWfInput: {
                    persona: payload.persona
                },
                userSocketId: payload.headers.socketId,
                canalSolicitud: payload.persona.canalSolicitud
            });
        });

        it('should return the expected object with persona and default canalSolicitud when persona canalSolicitud is not provided', () => {
            const payload = {
                persona: {
                    name: 'John Doe',
                    age: 30
                },
                headers: {
                    socketId: 'abc123'
                }
            };

            const result = precalificacionwfContracts.StartProcess(payload);

            expect(result).toEqual({
                bdmPrecalificacionWfInput: {
                    persona: payload.persona
                },
                userSocketId: payload.headers.socketId,
                canalSolicitud: 'Portal Corporativo'
            });
        });
    });

    describe('Procesamiento', () => {
        it('should do something', () => {
            // Add your test case here
        });
    });
});
