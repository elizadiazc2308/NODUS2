import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { createDeudaSchema, updateDeudaSchema, pagoDeudaSchema } from './schema.js';
import {
  getDeudasController,
  createDeudaController,
  getDeudaController,
  updateDeudaController,
  registrarPagoController,
} from './controller.js';

const router = Router();

router.get('/', getDeudasController);
router.post('/', validate(createDeudaSchema), createDeudaController);
router.get('/:id', getDeudaController);
router.put('/:id', validate(updateDeudaSchema), updateDeudaController);
router.post('/:id/pagos', validate(pagoDeudaSchema), registrarPagoController);

export default router;
