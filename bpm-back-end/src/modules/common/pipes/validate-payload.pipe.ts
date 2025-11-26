import {
  eventGetterResponse,
  EventManagerMessage,
  eventPosterResponse,
} from "@apap/event-decorator-companion";
import {
  ArgumentMetadata,
  Injectable,
  Optional,
  PipeTransform,
  Type,
} from "@nestjs/common";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import { PayloadIncorrectException } from "../rabbit/exceptions/payload-incorrect.exception";
export interface PayloadValidationPipeOptions {
  responseErrorsTo: eventGetterResponse | eventPosterResponse;
}

@Injectable()
export class PayloadValidationPipe<T>
  implements PipeTransform<EventManagerMessage<T>> {
  constructor(
    private dataType: Type<T>,
    @Optional() private options?: PayloadValidationPipeOptions,
  ) {}
  async transform(value: EventManagerMessage, metadata: ArgumentMetadata) {
    const obj = plainToInstance(this.dataType, value.data);

    const errors = await validate(obj as any);

    if (errors.length > 0) {
      if (this.options) {
        throw new PayloadIncorrectException(
          errors,
          this.options.responseErrorsTo,
        );
      } else {
        throw new PayloadIncorrectException(errors);
      }
    }

    return value;
  }
}
