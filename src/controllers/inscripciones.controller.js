import * as Inscripcion from '../models/inscripcion.model.js';
import { validarInscripcion } from '../validaciones/inscripcion.validacion.js';

const ESTADOS = ['Pendiente', 'Inscrito'];

// POST /api/inscripciones   (PÚBLICA: la usa el formulario de la página)
export async function crear(req, res) {
  const { error, datos } = validarInscripcion(req.body ?? {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  try {
    const id = await Inscripcion.crear(datos);
    // 201 = "Created": se creó algo nuevo
    res.status(201).json({ mensaje: '¡Gracias! Te contactaremos en menos de 24 horas', id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'No pudimos guardar la inscripción, intenta de nuevo' });
  }
}

// GET /api/inscripciones?estado=Pendiente   (solo admin)
export async function listar(req, res) {
  const { estado } = req.query;

  if (estado && !ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: `El estado debe ser: ${ESTADOS.join(', ')}` });
  }

  try {
    const inscripciones = await Inscripcion.obtenerTodas(estado);
    res.json(inscripciones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar las inscripciones' });
  }
}

// PATCH /api/inscripciones/5/estado   body: { estado: 'Inscrito' }   (solo admin)
export async function cambiarEstado(req, res) {
  const { estado } = req.body ?? {};

  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: `El estado debe ser: ${ESTADOS.join(', ')}` });
  }

  try {
    const existia = await Inscripcion.cambiarEstado(req.params.id, estado);

    if (!existia) {
      return res.status(404).json({ mensaje: 'La inscripción no existe' });
    }

    res.json({ mensaje: `Inscripción marcada como ${estado}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al cambiar el estado' });
  }
}