import { Router } from 'express';
import * as categoriasController from '../controllers/categorias.controller.js';
import { verificarToken, permitirRoles } from '../middlewares/auth.js';
import { soloSuCategoria } from '../middlewares/permisos.js';

// RUTAS: solo dicen "esta dirección la atiende esta función del controlador"
// Las categorías son públicas; jugadores, eventos y alineación solo con sesión iniciada
const router = Router();

// Escribir (o ver datos sensibles): solo admin o el profesor de ESA categoría
const puedeEditar = [verificarToken, permitirRoles('admin', 'profesor'), soloSuCategoria];

router.get('/', categoriasController.listar);                         // GET /api/categorias
// ⚠️ '/mias' va ANTES de '/:id': si no, Express creería que "mias" es un id
router.get('/mias', verificarToken, categoriasController.listarMias); // GET /api/categorias/mias
router.get('/:id', categoriasController.obtenerUna);                  // GET /api/categorias/3
router.get('/:id/jugadores', verificarToken, categoriasController.listarJugadores);   // GET /api/categorias/3/jugadores
router.get('/:id/eventos', verificarToken, categoriasController.listarEventos);       // GET /api/categorias/3/eventos?anio=2026&mes=11
router.get('/:id/alineacion', verificarToken, categoriasController.obtenerAlineacion); // GET /api/categorias/3/alineacion
router.get('/:id/alumnos', puedeEditar, categoriasController.listarAlumnos);           // GET /api/categorias/3/alumnos

router.put('/:id/eventos/:fecha', puedeEditar, categoriasController.guardarEvento);    // PUT    /api/categorias/3/eventos/2026-11-26
router.delete('/:id/eventos/:fecha', puedeEditar, categoriasController.borrarEvento);  // DELETE /api/categorias/3/eventos/2026-11-26

router.put('/:id/alineacion', puedeEditar, categoriasController.guardarAlineacion);   // PUT    /api/categorias/3/alineacion

export default router;