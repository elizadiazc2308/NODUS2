import * as aiService from './service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const chatController = asyncHandler(async (req, res) => {
  const result = await aiService.chat(req.body, req.user);
  res.json({ data: result });
});
