import{ decode } from 'jsonwebtoken';

class Jwt{
    async decodeToken(token: string){
        return decode(token, {complete :true});
    }
}

export default new Jwt();