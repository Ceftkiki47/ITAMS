import { Request } from 'express';

export interface PaginationOptions {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginationMeta {
  currentPage: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}

/**
 * Extract pagination parameters from request query.
 * Defaults: page=1, limit=10
 */
export const getPagination = (req: Request): PaginationOptions => {
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 10));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Build pagination metadata for response.
 */
export const getPaginationMeta = (
  totalItems: number,
  page: number,
  limit: number
): PaginationMeta => {
  return {
    currentPage: page,
    perPage: limit,
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
  };
};
