import { Router } from 'express';
import { getOutgoingTransactions, getOutgoingTransactionById, createOutgoingTransaction } from '../controllers/outgoingTransaction.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('outgoing.read'), getOutgoingTransactions);
router.get('/:id', requirePermission('outgoing.read'), getOutgoingTransactionById);
router.post('/', requirePermission('outgoing.create'), createOutgoingTransaction);

export default router;
