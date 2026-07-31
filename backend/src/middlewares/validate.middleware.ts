import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { sendBadRequest } from '../utils/responseHelper';

/**
 * Validation middleware — runs after express-validator checks.
 * If there are validation errors, returns 400 with error details.
 */
export const validate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err: any) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    sendBadRequest(res, 'Validasi gagal', formattedErrors);
    return;
  }

  next();
};
