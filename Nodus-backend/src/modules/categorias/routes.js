import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { createCategoriaSchema, updateCategoriaSchema } from './schema.js';
import {
  getCategoriasController,
  createCategoriaController,
  updateCategoriaController,
  deleteCategoriaController,
} from './controller.js';

const router = Router();

router.get('/', getCategoriasController);
router.post('/', validate(createCategoriaSchema), createCategoriaController);
router.put('/:id', validate(updateCategoriaSchema), updateCategoriaController);
router.delete('/:id', deleteCategoriaController);

export default router;
