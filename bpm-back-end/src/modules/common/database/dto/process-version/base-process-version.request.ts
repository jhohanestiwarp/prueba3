import { Process } from "../../../entities/process.entity";

export class BaseProcessVersionRequest {
    process: Process;
    version: string;
    isActive: boolean;
}
