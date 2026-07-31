import { Response } from 'express';

interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
  meta?: any;
}

export const sendSuccess = (
  res: Response,
  data: any = null,
  message: string = 'Berhasil',
  statusCode: number = 200,
  meta?: any
): Response => {
  const response: ApiResponse = { success: true, message };
  if (data !== null) response.data = data;
  if (meta) response.meta = meta;
  return res.status(statusCode).json(response);
};

export const sendCreated = (
  res: Response,
  data: any = null,
  message: string = 'Data berhasil dibuat'
): Response => {
  return sendSuccess(res, data, message, 201);
};

export const sendError = (
  res: Response,
  message: string = 'Terjadi kesalahan',
  statusCode: number = 500,
  errors?: any
): Response => {
  const response: ApiResponse = { success: false, message };
  if (errors) (response as any).errors = errors;
  return res.status(statusCode).json(response);
};

export const sendNotFound = (
  res: Response,
  message: string = 'Data tidak ditemukan'
): Response => {
  return sendError(res, message, 404);
};

export const sendUnauthorized = (
  res: Response,
  message: string = 'Tidak terautentikasi'
): Response => {
  return sendError(res, message, 401);
};

export const sendForbidden = (
  res: Response,
  message: string = 'Akses ditolak'
): Response => {
  return sendError(res, message, 403);
};

export const sendBadRequest = (
  res: Response,
  message: string = 'Input tidak valid',
  errors?: any
): Response => {
  return sendError(res, message, 400, errors);
};
