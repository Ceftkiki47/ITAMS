import { randomBytes } from 'crypto';

/**
 * Generate unique asset code.
 * Format: AST-YYYYMMDD-XXXX (random suffix)
 * Example: AST-20260731-A3F2
 */
export const generateAssetCode = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const suffix = randomBytes(2).toString('hex').toUpperCase();

  return `AST-${year}${month}${day}-${suffix}`;
};
