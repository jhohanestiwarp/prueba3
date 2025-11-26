import { UserFederation } from "./user-federation.dto";

export class BPMAuthentication {

    private userCookies: string;
    private bpmApiToken: string;
    private userData: any;
    private userFederationData: UserFederation;

    public constructor() {
        //This is intentional
    }

    public async setLoginData(_userData: any, _userCookies: string, _bpmApiToken: string){
        this.userData = _userData;
        this.userCookies = _userCookies;
        this.bpmApiToken = _bpmApiToken;
    }

    public async getCookies(){
        return this.userCookies;
    }

    public async getBpmApiToken(){
        return this.bpmApiToken;
    }

    public async getUserData(){
        return this.userData;
    }

    public async setUserFederationData(_userFederationData: UserFederation){
        this.userFederationData = _userFederationData;
    }

    public async getUserFederationData(){
        return this.userFederationData;
    }

}
