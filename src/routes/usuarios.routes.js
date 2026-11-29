import { Router } from 'express';
import * as usuariosController from '../controllers/usuarios.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

// Primero verifica el token, después el rol, y solo entonces llega al controlador
router.get('/', verificarToken, permitirRoles('admin'), usuariosController.listar);

export default router;