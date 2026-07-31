import { Router } from 'express';
import { getIncomingTransactions, getIncomingTransactionById, createIncomingTransaction } from '../controllers/incomingTransaction.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('incoming.read'), getIncomingTransactions);
router.get('/:id', requirePermission('incoming.read'), getIncomingTransactionById);
router.post('/', requirePermission('incoming.create'), createIncomingTransaction);

export default router;
