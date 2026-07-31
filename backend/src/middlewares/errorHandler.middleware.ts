import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/responseHelper';

/**
 * Global error handler middleware.
 * Catches all unhandled errors and returns a standardized response.
 */
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('[ERROR]', err.message);

  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Syntax Error (e.g. invalid JSON from body-parser)
  if (err instanceof SyntaxError && 'status' in err && (err as any).status === 400 && 'body' in err) {
    sendError(res, 'Format JSON tidak valid', 400);
    return;
  }

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    const errors = (err as any).errors.map((e: any) => ({
      field: e.path,
      message: e.message,
    }));
    sendError(res, 'Validasi database gagal', 400, errors);
    return;
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const errors = (err as any).errors.map((e: any) => ({
      field: e.path,
      message: `${e.path} sudah digunakan`,
    }));
    sendError(res, 'Data sudah ada', 409, errors);
    return;
  }

  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    sendError(res, 'Referensi data tidak valid atau data masih digunakan', 400);
    return;
  }

  sendError(res, 'Terjadi kesalahan internal server', 500);
};
