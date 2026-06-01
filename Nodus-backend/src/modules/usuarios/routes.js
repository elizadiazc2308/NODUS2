import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { updateUsuarioSchema } from './schema.js';
import { getMeController, updateMeController } from './controller.js';

const router = Router();

router.get('/me', getMeController);
router.put('/me', validate(updateUsuarioSchema), updateMeController);

export default router;
