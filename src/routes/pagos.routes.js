import { Router } from 'express';
import * as pagosController from '../controllers/pagos.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';
import { subirComprobante } from '../middlewares/subirComprobante.js';

const router = Router();

router.get('/', verificarToken, permitirRoles('admin', 'padre'), pagosController.listar);
router.post('/', verificarToken, permitirRoles('padre'), subirComprobante, pagosController.crear);
router.patch('/:id/estado', verificarToken, permitirRoles('admin'), pagosController.cambiarEstado);

export default router;