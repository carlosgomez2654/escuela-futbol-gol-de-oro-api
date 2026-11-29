import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

router.post('/login', authController.login);              // POST /api/auth/login
router.get('/yo', verificarToken, authController.yo);     // GET  /api/auth/yo

export default router;