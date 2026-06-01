import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { registerSchema, loginSchema, refreshSchema, logoutSchema } from './schema.js';
import {
  registerController,
  loginController,
  refreshController,
  logoutController,
} from './controller.js';

const router = Router();

router.post('/register', validate(registerSchema), registerController);
router.post('/login', validate(loginSchema), loginController);
router.post('/refresh', validate(refreshSchema), refreshController);
router.post('/logout', validate(logoutSchema), logoutController);

export default router;
