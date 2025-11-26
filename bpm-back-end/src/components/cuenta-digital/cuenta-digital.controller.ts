import { HttpStatus, Controller } from "@nestjs/common";
import { Response } from 'express';
import { BonitaMessageService } from "../../modules/common/bonita/service/bonita-message.service";
import { Logger } from "../../modules/common/logger/services/logger.service";
import { CuentaDigitalService } from "./cuenta-digital.service";


const INFO = "info";
const MESSAGE_RECEIVED = "message received !";
const STANDARD_ERROR_MESSAGE = "Ha ocurrido un error";
const CUENTADIGITAL_PROCESS_INSTANCE_SUCCESS = "Proceso iniciado Satisfactoriamente.";

@Controller()
export class CuentaDigitalController {

    constructor(

        private readonly logger: Logger,
        private readonly CuentaDigitalService: CuentaDigitalService,
        private readonly bonitaMessageService: BonitaMessageService,
    ) {
        this.logger.setDetails({
            controllerName: "CuentaDigital",
            description: "CuentaDigital controller",
        });
    }

    //METODOS WEB
    public async emitirNotificacion(payload: any, res: Response) {
        try {
            await this.CuentaDigitalService.emitirNotificacion(payload);
            return res.status(HttpStatus.OK).send();
        } catch (error) {
            return res.status(HttpStatus.BAD_REQUEST).send();
        }
    }

}