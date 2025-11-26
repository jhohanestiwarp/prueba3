import { afiliacionCanalesCuentaDigitalContracts } from '../../../src/components/afiliacion-canales-cuenta-digital/afiliacion-canales-cuenta-digital.contracts';

describe('afiliacionCanalesCuentaDigitalContracts', () => {
    it('should return the expected payload for StartProcess', () => {
        const payload = {
            persona: {
                name: 'John Doe',
                age: 30,
                email: 'johndoe@example.com'
            },
            headers: {
                socketId: 'abc123',
                idSucursal: 12345
            }
        };

        const expectedPayload = {
            bdmCuentaDigitalInput: {
                persona: {
                    name: 'John Doe',
                    age: 30,
                    email: 'johndoe@example.com'
                }
            },
            userSocketId: 'abc123',
            userIdSucursal: 12345
        };

        const result = afiliacionCanalesCuentaDigitalContracts.StartProcess(payload);

        expect(result).toEqual(expectedPayload);
    });
});
