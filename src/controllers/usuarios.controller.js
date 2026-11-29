import * as Usuario from '../models/usuario.model.js';

// GET /api/usuarios   (solo admin)
export async function listar(req, res) {
  try {
    const usuarios = await Usuario.obtenerTodos();
    res.json(usuarios);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar los usuarios' });
  }
}