import  bonitaConfig  from "../config/bonita.config";

export class BPMLoginData{

    private static bpmLoginData: BPMLoginData;
    private readonly user: string ="";
    private readonly password: string = "";
    private readonly redirect = false;
    private userCookies = "";
    private bpmApiToken = "";
    public isLoggedIn = false;
  
    private constructor(){
        const userData = bonitaConfig();
        this.user = userData.bonitaServiceConfig.user;
        this.password = userData.bonitaServiceConfig.password;
        this.redirect = false;
        this.isLoggedIn = true;
    }

    public static getBPMLoginDataInstance(){
        if(!BPMLoginData.bpmLoginData) BPMLoginData.bpmLoginData = new BPMLoginData()
        return BPMLoginData.bpmLoginData;
    }

    public async getLoginObject():Promise<any>{
        return{
            username: this.user,
            password: this.password,
            redirect: this.redirect
        }
    }

    public async setLoginData(userCookies: string, bpmApiToken: string){
        this.userCookies = userCookies;
        this.bpmApiToken = bpmApiToken;
        this.isLoggedIn = true;
    }

    public async getCookies(): Promise<string>{
        return this.userCookies;
        
    }

    public async getBpmApiToken(): Promise<string>{
        return this.bpmApiToken;
       
    }
}
