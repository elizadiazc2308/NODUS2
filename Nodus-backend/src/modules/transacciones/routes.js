import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { createTransaccionSchema, updateTransaccionSchema } from './schema.js';
import {
  getTransaccionesController,
  createTransaccionController,
  getTransaccionController,
  updateTransaccionController,
  deleteTransaccionController,
} from './controller.js';

const router = Router();

router.get('/', getTransaccionesController);
router.post('/', validate(createTransaccionSchema), createTransaccionController);
router.get('/:id', getTransaccionController);
router.put('/:id', validate(updateTransaccionSchema), updateTransaccionController);
router.delete('/:id', deleteTransaccionController);

export default router;
