import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { ERROR_MESSAGE } from '#constants';

function hasStatus(err: unknown): err is Error & { status: number } {
  return (
    err instanceof Error && 'status' in err && typeof err.status === 'number'
  );
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(err: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (err instanceof HttpException) {
      const status = err.getStatus();
      const body = err.getResponse();

      const payload =
        typeof body === 'string'
          ? { message: body }
          : (body as { message?: string | string[]; details?: unknown });

      const message = Array.isArray(payload.message)
        ? payload.message.join(', ')
        : (payload.message ?? err.message);

      return res.status(status).json({
        success: false,
        message,
        ...(payload.details != null ? { details: payload.details } : {}),
      });
    }

    if (hasStatus(err) && err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({
        success: false,
        message: ERROR_MESSAGE.BAD_REQUEST,
      });
    }

    if (err instanceof Error && 'sqlState' in err && err.sqlState === '23503') {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: ERROR_MESSAGE.BAD_REQUEST,
      });
    }

    console.error(err);
    return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: ERROR_MESSAGE.INTERNAL_SERVER_ERROR,
    });
  }
}
