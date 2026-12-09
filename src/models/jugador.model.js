import { db } from '../config/db.js';

// Los jugadores de una categoría, con su posición y su edad calculada
export async function obtenerPorCategoria(categoriaId) {
  const [filas] = await db.execute(
    `SELECT j.id, j.nombre,
            TIMESTAMPDIFF(YEAR, j.fecha_nacimiento, CURDATE()) AS edad,
            p.codigo AS posicion_codigo, p.nombre AS posicion
     FROM jugadores j
     LEFT JOIN posiciones p ON j.posicion_id = p.id
     WHERE j.categoria_id = ?
     ORDER BY j.nombre`,
    [categoriaId],
  );
  return filas;
}

// La ficha COMPLETA de los jugadores de una categoría (datos de salud y del acudiente).
// Son datos sensibles: solo los ve el admin o el profesor de esa categoría
export async function obtenerFichasPorCategoria(categoriaId) {
  const [filas] = await db.execute(
    `SELECT j.id, j.nombre,
            TIMESTAMPDIFF(YEAR, j.fecha_nacimiento, CURDATE()) AS edad,
            p.codigo AS posicion_codigo, p.nombre AS posicion,
            j.eps, j.tipo_sangre, j.categoria_id,
            a.nombre AS acudiente, a.whatsapp
     FROM jugadores j
     JOIN acudientes a ON j.acudiente_id = a.id
     LEFT JOIN posiciones p ON j.posicion_id = p.id
     WHERE j.categoria_id = ?
     ORDER BY j.nombre`,
    [categoriaId],
  );
  return filas;
}

// ¿Todos estos jugadores pertenecen a esta categoría?
export async function todosSonDeLaCategoria(jugadorIds, categoriaId) {
  if (jugadorIds.length === 0) return true;

  // Un ? por cada id:  [10, 11, 12] → "?, ?, ?"
  const signos = jugadorIds.map(() => '?').join(', ');

  const [filas] = await db.execute(
    `SELECT COUNT(*) AS cantidad
     FROM jugadores
     WHERE categoria_id = ? AND id IN (${signos})`,
    [categoriaId, ...jugadorIds],
  );
  return filas[0].cantidad === jugadorIds.length;
}

// ¿Este jugador es hijo del acudiente que tiene esta cuenta de usuario?
export async function esHijoDe(jugadorId, usuarioId) {
  const [filas] = await db.execute(
    `SELECT j.id
     FROM jugadores j
     JOIN acudientes a ON j.acudiente_id = a.id
     WHERE j.id = ? AND a.usuario_id = ?`,
    [jugadorId, usuarioId],
  );
  return filas.length > 0;
}