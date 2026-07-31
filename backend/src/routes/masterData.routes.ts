import { Router } from 'express';
import { body } from 'express-validator';
import { Category, Brand, Supplier, Location, Department } from '../models';
import { createMasterDataController } from '../controllers/masterData.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

// Master Data endpoints require 'master.read', 'master.create', etc.
router.use(authenticate);

const registerCrud = (path: string, model: any) => {
  const controller = createMasterDataController(model);
  
  router.get(path, requirePermission('master.read'), controller.getAll);
  router.get(`${path}/:id`, requirePermission('master.read'), controller.getById);
  
  router.post(
    path,
    requirePermission('master.create'),
    [body('name').notEmpty().withMessage('Nama wajib diisi')],
    validate,
    controller.create
  );
  
  router.put(
    `${path}/:id`,
    requirePermission('master.update'),
    [body('name').notEmpty().withMessage('Nama wajib diisi')],
    validate,
    controller.update
  );
  
  router.delete(`${path}/:id`, requirePermission('master.delete'), controller.remove);
};

// Register all master data endpoints
registerCrud('/categories', Category);
registerCrud('/brands', Brand);
registerCrud('/suppliers', Supplier); // Supplier needs more validation in production, but generic works for basic CRUD
registerCrud('/locations', Location);
registerCrud('/departments', Department);

export default router;
