import * as Categoria from '../models/categoria.model.js';

// ¿Puede modificar ESTA categoría?
// - El admin puede con todas.
// - El profesor solo con las categorías que dirige.
// Va DESPUÉS de verificarToken (necesita req.usuario)
export async function soloSuCategoria(req, res, next) {
  if (req.usuario.rol === 'admin') {
    return next();
  }

  try {
    const esSuya = await Categoria.esDelProfesor(req.params.id, req.usuario.id);

    if (!esSuya) {
      return res.status(403).json({ mensaje: 'Esta categoría no es tuya' });
    }

    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al revisar los permisos' });
  }
}