import { Router } from 'express';
import { verifyReturn } from '../controllers/borrowing.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

// Maps to PUT /api/v1/returns/:id/verify
router.put('/:id/verify', requirePermission('return.verify'), verifyReturn);

export default router;
