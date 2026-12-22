import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const logid =
      response.getHeader('logid') ||
      response.getHeader('x-log-id') ||
      request.logid ||
      request.id;

    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && !Array.isArray(data)) {
          const { success, statusCode, ...rest } = data;
          // New object banao — proper key order ke saath
          const ordered = { success, statusCode, logid, ...rest };
          response.body = ordered;
          return ordered;
        }
        response.body = data;
        return data;
      }),
      catchError((err) => {
        const errorResponse = {
          statusCode: err.status || err.statusCode || 500,
          logid,
          message: err.message,
          error: err.response?.message || err.response?.error || err.name,
        };
        response.body = errorResponse;

        if (err.response && typeof err.response === 'object') {
          err.response = {
            statusCode: err.response.statusCode || err.status || 500,
            logid,
            message: err.response.message || err.message,
            error: err.response.error || err.name,
          };
        } else {
          err.response = errorResponse;
        }

        return throwError(() => err);
      }),
    );
  }
}
