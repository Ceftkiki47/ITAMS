import { Router } from 'express';
import { body } from 'express-validator';
import { login, refreshToken, logout, me } from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').notEmpty().withMessage('Password wajib diisi'),
  ],
  validate,
  login
);

router.post(
  '/refresh',
  [body('refreshToken').notEmpty().withMessage('Refresh token wajib diisi')],
  validate,
  refreshToken
);

router.post('/logout', authenticate, logout);

router.get('/me', authenticate, me);

export default router;
