import {
    ArgumentMetadata,
    BadRequestException,
    Injectable,
    Logger,
    PipeTransform,
} from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { PayloadIncorrectException } from "../../../modules/common/rabbit/exceptions/payload-incorrect.exception";

@Injectable()
export class ValidacionWorkflowPipe<T extends object> implements PipeTransform {
    private readonly logger = new Logger(ValidacionWorkflowPipe.name);

    constructor(private readonly dtoClass: new () => T) { }

    async transform(value: any, metadata: ArgumentMetadata) {
        if (!value) {
            this.logger.error("Validation failed: Payload is empty or undefined");
            throw new BadRequestException("Payload is empty or undefined");
        }

        if (!value.data) {
            this.logger.error("Validation failed: Payload missing 'data' property");
            throw new BadRequestException("Payload missing 'data' property");
        }

        const object = plainToInstance(this.dtoClass, value.data);

        const errors = await validate(object, {
            whitelist: true,
            forbidNonWhitelisted: false,
            skipMissingProperties: false,
        });

        if (errors.length > 0) {
            errors.forEach(error => {
                if (error.constraints) {
                    this.logger.error(`Validation failed: ${JSON.stringify(error.constraints)}`);
                } else if (error.children && error.children.length > 0) {
                    error.children.forEach(childError => {
                        if (childError.constraints) {
                            this.logger.error(`Validation failed child: ${JSON.stringify(childError.constraints)}`);
                        }
                    });
                } else {
                    this.logger.error(`Validation failed with unknown error structure: ${JSON.stringify(error)}`);
                }
            });
            throw new PayloadIncorrectException(errors);
        }


        value.data = object;
        return value;
    }
}