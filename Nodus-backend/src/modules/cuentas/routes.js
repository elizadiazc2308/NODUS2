import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { createCuentaSchema, updateCuentaSchema } from './schema.js';
import {
  getCuentasController,
  createCuentaController,
  getCuentaController,
  updateCuentaController,
  deleteCuentaController,
} from './controller.js';

const router = Router();

router.get('/', getCuentasController);
router.post('/', validate(createCuentaSchema), createCuentaController);
router.get('/:id', getCuentaController);
router.put('/:id', validate(updateCuentaSchema), updateCuentaController);
router.delete('/:id', deleteCuentaController);

export default router;
