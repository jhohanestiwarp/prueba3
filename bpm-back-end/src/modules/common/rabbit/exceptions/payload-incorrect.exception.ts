import { ValidationError } from "class-validator";

export class PayloadIncorrectException extends Error {
  public paramsErrorList: Record<string, string> = {};
  private responseTo?: string = null;
  constructor(errorList: ValidationError[], responseErrorTo?: string) {
    super();

    this.name = "payload-incorrect-exception";

    if (errorList.length > 0) {
      for (const err of errorList) {
        this.paramsErrorList[err.property] = err.toString();
      }

      this.message = `Payload data received not valid.`;
      if (responseErrorTo) {
        this.responseTo = responseErrorTo;
      }
    }
  }

  get errorEvent(): string | null {
    return this.responseTo;
  }
}
