import * as Categoria from '../models/categoria.model.js';
import * as Jugador from '../models/jugador.model.js';
import * as Evento from '../models/evento.model.js';
import * as Alineacion from '../models/alineacion.model.js';
import { esFechaValida, validarEvento } from '../validaciones/evento.validacion.js';
import { validarAlineacion } from '../validaciones/alineacion.validacion.js';

// CONTROLADOR: recibe la petición, le pide los datos al modelo y responde

export async function listar(req, res) {
  try {
    const categorias = await Categoria.obtenerTodas();
    res.json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar las categorías' });
  }
}

// GET /api/categorias/mias   (requiere token) → las categorías del usuario según su rol
export async function listarMias(req, res) {
  try {
    const categorias = await Categoria.obtenerDelUsuario(req.usuario.id, req.usuario.rol);
    res.json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar tus categorías' });
  }
}

export async function obtenerUna(req, res) {
  try {
    const categoria = await Categoria.obtenerPorId(req.params.id);

    if (!categoria) {
      return res.status(404).json({ mensaje: 'La categoría no existe' });
    }

    res.json(categoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar la categoría' });
  }
}

// GET /api/categorias/3/jugadores
export async function listarJugadores(req, res) {
  try {
    const jugadores = await Jugador.obtenerPorCategoria(req.params.id);
    res.json(jugadores);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar los jugadores' });
  }
}

// GET /api/categorias/3/alumnos   (solo admin o el profesor de esa categoría)
export async function listarAlumnos(req, res) {
  try {
    const alumnos = await Jugador.obtenerFichasPorCategoria(req.params.id);
    res.json(alumnos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar los alumnos' });
  }
}

// GET /api/categorias/3/eventos?anio=2026&mes=11
export async function listarEventos(req, res) {
  const hoy = new Date();
  // Si no mandan año o mes, se usa el mes actual
  const anio = Number(req.query.anio) || hoy.getFullYear();
  const mes = Number(req.query.mes) || hoy.getMonth() + 1;

  if (mes < 1 || mes > 12) {
    return res.status(400).json({ mensaje: 'El mes debe estar entre 1 y 12' });
  }

  try {
    const eventos = await Evento.obtenerPorMes(req.params.id, anio, mes);
    res.json(eventos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar los eventos' });
  }
}

// GET /api/categorias/3/alineacion
export async function obtenerAlineacion(req, res) {
  try {
    const alineacion = await Alineacion.obtenerPorCategoria(req.params.id);

    if (!alineacion) {
      return res.status(404).json({ mensaje: 'Esta categoría no tiene alineación' });
    }

    res.json(alineacion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar la alineación' });
  }
}

// PUT /api/categorias/3/eventos/2026-11-26   body: { titulo, tipo, hora, lugar }
export async function guardarEvento(req, res) {
  const { id, fecha } = req.params;

  if (!esFechaValida(fecha)) {
    return res.status(400).json({ mensaje: 'La fecha debe existir y tener el formato AAAA-MM-DD' });
  }

  const error = validarEvento(req.body ?? {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const { titulo, tipo, hora, lugar } = req.body;
  const evento = { titulo: titulo.trim(), tipo, hora, lugar: lugar.trim() };

  try {
    await Evento.guardar(id, fecha, evento);
    res.json({ mensaje: 'Evento guardado', evento: { fecha, ...evento } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al guardar el evento' });
  }
}

// DELETE /api/categorias/3/eventos/2026-11-26
export async function borrarEvento(req, res) {
  const { id, fecha } = req.params;

  if (!esFechaValida(fecha)) {
    return res.status(400).json({ mensaje: 'La fecha debe existir y tener el formato AAAA-MM-DD' });
  }

  try {
    const borrado = await Evento.borrar(id, fecha);

    if (!borrado) {
      return res.status(404).json({ mensaje: 'Ese día no tiene evento' });
    }

    res.json({ mensaje: 'Evento borrado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al borrar el evento' });
  }
}

// PUT /api/categorias/3/alineacion
// body: { formacion_id: 1, asignaciones: [{ numero: 0, jugador_id: 1 }, ...] }
export async function guardarAlineacion(req, res) {
  const categoriaId = Number(req.params.id);

  // 1. ¿El body tiene la forma correcta?
  const error = validarAlineacion(req.body ?? {});
  if (error) {
    return res.status(400).json({ mensaje: error });
  }

  const { formacion_id, asignaciones } = req.body;

  try {
    // 2. ¿Existe la formación?
    if (!(await Alineacion.existeFormacion(formacion_id))) {
      return res.status(400).json({ mensaje: 'La formación no existe' });
    }

    // 3. ¿Todos los jugadores son de ESTA categoría?
    const jugadorIds = asignaciones.map((a) => a.jugador_id);
    if (!(await Jugador.todosSonDeLaCategoria(jugadorIds, categoriaId))) {
      return res.status(400).json({ mensaje: 'Hay jugadores que no son de esta categoría' });
    }

    // 4. Guardar todo en una transacción
    await Alineacion.guardar(categoriaId, formacion_id, asignaciones);

    // 5. Devolver la alineación tal como quedó guardada
    const alineacion = await Alineacion.obtenerPorCategoria(categoriaId);
    res.json(alineacion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al guardar la alineación' });
  }
}