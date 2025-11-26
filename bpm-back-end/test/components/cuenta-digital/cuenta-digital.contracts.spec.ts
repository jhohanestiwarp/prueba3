import { cuentadigitalContracts } from '../../../src/components/cuenta-digital/cuenta-digital.contracts';

describe('cuentadigitalContracts', () => {
    it('should return the expected object for StartProcess', () => {
        const payload = {
            persona: {
                name: 'John Doe',
                canalSolicitud: 'Mobile App'
            },
            headers: {
                socketId: 'abc123'
            }
        };

        const result = cuentadigitalContracts.StartProcess(payload);

        expect(result).toEqual({
            bdmCuentaDigitalInput: {
                persona: {
                    name: 'John Doe',
                    canalSolicitud: 'Mobile App'
                }
            },
            userSocketId: 'abc123',
            canalSolicitud: 'Mobile App'
        });
    });

});
