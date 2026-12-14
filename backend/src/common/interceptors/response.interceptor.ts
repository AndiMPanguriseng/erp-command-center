import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<T>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiSuccessResponse<T>> {
    return next.handle().pipe(
      map((result: unknown) => {
        if (
          result !== null &&
          typeof result === 'object' &&
          !Array.isArray(result)
        ) {
          const record = result as Record<string, unknown>;
          if ('success' in record && typeof record.success === 'boolean') {
            return result as ApiSuccessResponse<T>;
          }
          if ('data' in record && 'meta' in record) {
            return {
              success: true,
              data: record.data as T,
              meta: record.meta as Record<string, unknown>,
            };
          }
        }

        return {
          success: true,
          data: (result === undefined ? null : result) as T,
        };
      }),
    );
  }
}
