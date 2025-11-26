import { ArgumentMetadata, BadRequestException, Injectable, Logger, PipeTransform } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { AliadosHipotecarioSimple } from "../dto/AliadosHipotecarioSimple.dto";
import { AliadosHipotecarioPrecalificar } from "../dto/AliadosHipotecarioPrecalificar.dto";
import { PayloadIncorrectException } from "../../../modules/common/rabbit/exceptions/payload-incorrect.exception";

@Injectable()
export class ValidacionAliadosHipotecarioPipe implements PipeTransform {

    private readonly logger = new Logger(ValidacionAliadosHipotecarioPipe.name);

    async transform(value: any, {metatype}: ArgumentMetadata) {
        if (!value.data.type) {
            this.logger.error(`Validation failed: Tag 'type' is required`);
            throw new BadRequestException("Tag 'type' is required");
        } 

        let dto: any;
        if (value.data.type === 'simple') {
            dto = AliadosHipotecarioSimple;
        } else if (value.data.type === 'precalificar') {
            dto = AliadosHipotecarioPrecalificar;
        } else {
            this.logger.error(`Validation failed: Invalid type value`);
            throw new BadRequestException('Invalid type value');
        }

        const object = plainToInstance(dto, value.data);
        const errors = await validate(object);
        
        if (errors.length > 0) {
            errors.forEach(error => {
                this.logger.error(`Validation failed: ${JSON.stringify(error.constraints)}`);
            });
            throw new PayloadIncorrectException(errors);
        }

        return value;
    }

}