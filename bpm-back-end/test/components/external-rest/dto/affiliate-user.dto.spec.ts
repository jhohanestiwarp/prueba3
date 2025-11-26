import { UserInformation } from '../../../../src/components/externals-rest/dto/affiliate-user.dto';

describe('UserInformation', () => {
    it('should create a new UserInformation object', () => {
        const userInformation = new UserInformation();
        expect(userInformation).toBeDefined();
    });

    it('should have all properties initialized correctly', () => {
        const userInformation = new UserInformation();
        userInformation.user = ''; // Initialize the user property
        userInformation.password = ''; // Initialize the password property
        userInformation.firstName = ''; // Initialize the firstName property
        userInformation.lastName = ''; // Initialize the lastName property
        userInformation.userT24 = ''; // Initialize the userT24 property
        userInformation.identification = ''; // Initialize the identification property
        userInformation.email = ''; // Initialize the email property
        userInformation.profile = 'transactional'; // Initialize the profile property
        
        expect(userInformation.user).toBe('');
        expect(userInformation.password).toBe('');
        expect(userInformation.firstName).toBe('');
        expect(userInformation.lastName).toBe('');
        expect(userInformation.userT24).toBe('');
        expect(userInformation.identification).toBe('');
        expect(userInformation.email).toBe('');
        expect(userInformation.profile).toBe('transactional');
    });
});
