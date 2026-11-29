import { Router } from 'express';
import * as categoriasController from '../controllers/categorias.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';
import { soloSuCategoria } from '../middlewares/permisos.js';


// RUTAS: solo dicen "esta dirección la atiende esta función del controlador"
const router = Router();

const puedeEditar = [verificarToken, permitirRoles('admin', 'profesor'), soloSuCategoria];

router.get('/', categoriasController.listar);                          // GET /api/categorias
router.get('/:id', categoriasController.obtenerUna);                   // GET /api/categorias/3
router.get('/:id/jugadores', verificarToken, categoriasController.listarJugadores);    // GET /api/categorias/3/jugadores
router.get('/:id/eventos', verificarToken, categoriasController.listarEventos);        // GET /api/categorias/3/eventos?anio=2026&mes=11
router.get('/:id/alineacion', verificarToken, categoriasController.obtenerAlineacion); // GET /api/categorias/3/alineacion
router.put('/:id/eventos/:fecha', puedeEditar, categoriasController.guardarEvento);
router.delete('/:id/eventos/:fecha', puedeEditar, categoriasController.borrarEvento);
router.put('/:id/alineacion', puedeEditar, categoriasController.guardarAlineacion);

export default router; 