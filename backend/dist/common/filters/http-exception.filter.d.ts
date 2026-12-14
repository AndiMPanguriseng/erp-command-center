import { type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
export interface ApiErrorResponse {
    success: false;
    statusCode: number;
    message: string;
}
export declare class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger;
    catch(exception: unknown, host: ArgumentsHost): void;
}
