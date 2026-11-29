import { Router } from 'express';
import * as inscripcionesController from '../controllers/inscripciones.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';

const router = Router();

// Pública: cualquiera que visite la página puede inscribirse
router.post('/', inscripcionesController.crear);

// Solo el admin las ve y las gestiona
router.get('/', verificarToken, permitirRoles('admin'), inscripcionesController.listar);
router.patch('/:id/estado', verificarToken, permitirRoles('admin'), inscripcionesController.cambiarEstado);

export default router;