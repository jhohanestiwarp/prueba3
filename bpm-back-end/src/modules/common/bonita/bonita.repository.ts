import { BPMLoginData } from "./dto/bpm-login-data.dto";
import { Agent } from "https";
import { bonitaUrlCatalog } from "./config/bonita-url-catalog.config";
import { BPMAuthentication } from "./dto/bpm-authentication.dto";
import { TipoURL } from './TipoUrl';
import bonitaConfig  from "./config/bonita.config";
import { stringify } from 'querystring';

class BonitaRepository{

    private BaseURL: string;
    constructor(){
        // This is intentional 
    }

    public async getLoginOptions(bpmAuthentication: BPMLoginData): Promise<any>{
        const axioConf = await this.getAxioConfig();
        const data = await bpmAuthentication.getLoginObject();

        await this.confAxios(axioConf, TipoURL.POST, bonitaUrlCatalog.post.login, bpmAuthentication);
        axioConf.data = stringify(data);

        return axioConf;
    }
    private async getAxioConfig(){
        return {
            method: "",
            url: "",
            baseURL: "",
            timeout: 0,
            headers: {},
            data: {},
            params: {},
            httpsAgent: new Agent({
                rejectUnauthorized: false
            })
        }

    }
    private async confAxios(axioConf: any, tipoUrl: TipoURL, url: string, bpmAuthentication: BPMAuthentication | BPMLoginData) {
        let headers: any = {};
        let userCookies = "";
        let bpmApiToken = "";
        let method = "";
        const config = bonitaConfig();

        bpmApiToken = await bpmAuthentication.getBpmApiToken();
        userCookies = await bpmAuthentication.getCookies();

        if (userCookies === undefined || userCookies.trim() === ""){
            headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
        } else {
            headers = { 'Cookie': userCookies.trim(), 'X-Bonita-API-Token': bpmApiToken.split("=")[1].trim() }
        }

        if(tipoUrl === TipoURL.GET){
            method = bonitaUrlCatalog.get.method;
        } else if(tipoUrl === TipoURL.POST){
            method = bonitaUrlCatalog.post.method;
        } else if(tipoUrl === TipoURL.PUT){
            method = bonitaUrlCatalog.put.method;
        } else {
            method = bonitaUrlCatalog.delete.method;
        }

        this.BaseURL = config.bonitaServiceConfig.BASE_URL;
        if (!this.BaseURL.endsWith("/")) {
            this.BaseURL = this.BaseURL + "/";
        }
        axioConf.baseURL = this.BaseURL;
        axioConf.timeout = config.bonitaServiceConfig.TIMEOUT;
        axioConf.headers = headers;
        axioConf.method = method;
        axioConf.url = url;
        axioConf.httpsAgent = new Agent({
            rejectUnauthorized: false
        });
    }

    public async getOptionsAxio(tipourl: TipoURL, url: string, bpmAuthentication: BPMAuthentication): Promise<any> {
         const axiosConf = await this.getAxioConfig();
         await this.confAxios(axiosConf, tipourl, url, bpmAuthentication);
         return axiosConf;
    }

    public async getExecHumanTaskAxioOptions(bpmAuthentication: BPMAuthentication, headersP: any, dataP: any): Promise<any> {
        const axioConf = await this.getAxioConfig();

        await this.confAxios(axioConf, TipoURL.POST, bonitaUrlCatalog.post.execUserTask, bpmAuthentication);
        axioConf.url = axioConf.url.replace(":idUserTask", headersP.idUserTask);

        if (dataP) {
            axioConf.data = dataP
        }

        return axioConf;
    }
    
    public async getSendMessageAxioOptions(bpmAuthentication: BPMAuthentication, headersP: any, dataP: any): Promise<any> {
        const axioConf = await this.getAxioConfig();

        await this.confAxios(axioConf, TipoURL.POST, bonitaUrlCatalog.post.sendMessage, bpmAuthentication);

        axioConf.data = {
            "messageName": headersP.messageName,
            "targetProcess": headersP.targetProcess,
            "messageContent": dataP,
            "correlations": {
                "idProcessInstance": {
                    "value": headersP.idProcessInstance,
                    "type": "java.lang.Long"
                }
            }
        }

        return axioConf;
    }
}

export default new BonitaRepository;