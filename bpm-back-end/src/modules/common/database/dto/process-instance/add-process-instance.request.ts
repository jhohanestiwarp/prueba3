import { ProcessVersions} from "../../../entities/process-version.entity";
import { AgenciesRep } from "../../../entities/agencies-rep.entity";


export class AddProcessInstanceRequest {
    processVersion: ProcessVersions;
    agencyRep: AgenciesRep;
    idCustomer: number;
    idProcessInstanceBPM: number;
    reference: string;
    userStart: string;
    dateStart: Date;
}