import { HttpException, HttpStatus } from '@nestjs/common';

export interface ErrorResponse {
    code: string;
    type: 'technical';
    message: string;
    errors: Array<{
        details: string;
        message: string;
    }>;
}

export class TimeoutException extends HttpException {
    constructor(message: string, details: string) {
        const response: ErrorResponse = {
            code: HttpStatus.REQUEST_TIMEOUT.toString(),
            type: 'technical',
            message,
            errors: [{
                details,
                message
            }]
        };
        super(response, HttpStatus.REQUEST_TIMEOUT);
    }
}

export class ExternalServiceException extends HttpException {
    constructor(message: string, details: string) {
        const response: ErrorResponse = {
            code: HttpStatus.BAD_GATEWAY.toString(),
            type: 'technical',
            message,
            errors: [{
                details,
                message
            }]
        };
        super(response, HttpStatus.BAD_GATEWAY);
    }
}
