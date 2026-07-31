import { Request } from 'express';

/**
 * Extended Express Request with authenticated user data.
 */
export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    name: string;
    roleId: number;
    roleName: string;
    permissions: string[];
  };
}

/**
 * Asset status enum — matches SDD Bab 6.4
 */
export enum AssetStatus {
  AVAILABLE = 'Available',
  BORROWED = 'Borrowed',
  IN_USE_PROJECT = 'In Use (Project)',
  MAINTENANCE = 'Maintenance',
  BROKEN = 'Broken',
  LOST = 'Lost',
  DISPOSED = 'Disposed',
}

/**
 * Borrowing status enum — matches SDD activity diagram
 */
export enum BorrowingStatus {
  REQUESTED = 'Requested',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  BORROWED = 'Borrowed',
  RETURNED = 'Returned',
  DONE = 'Done',
}

/**
 * Maintenance status enum
 */
export enum MaintenanceStatus {
  REPORTED = 'Reported',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  FAILED = 'Failed',
}

/**
 * Project status enum
 */
export enum ProjectStatus {
  ACTIVE = 'Active',
  ON_HOLD = 'On Hold',
  CLOSED = 'Closed',
}

/**
 * Asset-project allocation status
 */
export enum AllocationStatus {
  ACTIVE = 'Active',
  RELEASED = 'Released',
  TRANSFERRED = 'Transferred',
}

/**
 * Outgoing transaction type enum — matches SDD
 */
export enum OutgoingType {
  SOLD = 'Dijual',
  DONATED = 'Hibah',
  DISPOSED = 'Dibuang',
  TRANSFERRED = 'Dipindahkan',
}
