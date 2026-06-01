import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { chatSchema } from './schema.js';
import { chatController } from './controller.js';

const router = Router();

router.post('/chat', validate(chatSchema), chatController);

export default router;
