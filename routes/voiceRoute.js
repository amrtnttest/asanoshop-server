import express from 'express';
import { parseVoiceOrder } from '../controllers/voiceController.js';
import authUser from '../middlewares/authUser.js';

const voiceRouter = express.Router();

voiceRouter.post('/parse', authUser, parseVoiceOrder);

export default voiceRouter;