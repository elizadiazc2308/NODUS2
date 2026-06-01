import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { createContactoSchema, updateContactoSchema } from './schema.js';
import {
  getContactosController,
  createContactoController,
  getContactoController,
  updateContactoController,
  deleteContactoController,
} from './controller.js';

const router = Router();

router.get('/', getContactosController);
router.post('/', validate(createContactoSchema), createContactoController);
router.get('/:id', getContactoController);
router.put('/:id', validate(updateContactoSchema), updateContactoController);
router.delete('/:id', deleteContactoController);

export default router;
