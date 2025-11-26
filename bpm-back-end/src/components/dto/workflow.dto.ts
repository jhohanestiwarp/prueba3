import { IsArray } from "class-validator";
import { PersonaWFDTO } from "./persona-wf.dto";
import { InformacionTransaccional } from "./informacion-transaccional.dto";

export class WorkflowDTO {

    persona: PersonaWFDTO;

    @IsArray()
    coacreditados: PersonaWFDTO[];

    @IsArray()
    informacionesTransaccionales: InformacionTransaccional[];

}
