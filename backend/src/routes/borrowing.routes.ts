import { Router } from 'express';
import { getBorrowings, getBorrowingById, requestBorrowing, approveBorrowing, rejectBorrowing, submitReturn } from '../controllers/borrowing.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('borrowing.read'), getBorrowings);
router.get('/:id', requirePermission('borrowing.read'), getBorrowingById);

router.post('/', requirePermission('borrowing.request'), requestBorrowing);
router.put('/:id/approve', requirePermission('borrowing.approve'), approveBorrowing);
router.put('/:id/reject', requirePermission('borrowing.approve'), rejectBorrowing);
router.post('/:id/return', requirePermission('borrowing.return'), submitReturn);

export default router;
