import { db } from '../config/db.js';

// Los eventos de una categoría en un mes (mes de 1 a 12)
export async function obtenerPorMes(categoriaId, anio, mes) {
  const [filas] = await db.execute(
    `SELECT id, fecha, hora, titulo, tipo, lugar
     FROM eventos
     WHERE categoria_id = ? AND YEAR(fecha) = ? AND MONTH(fecha) = ?
     ORDER BY fecha`,
    [categoriaId, anio, mes],
  );
  return filas;
}

// Crea el evento del día, o lo reemplaza si ese día ya tenía uno
// (UNIQUE(categoria_id, fecha) es lo que detecta el "duplicado")
export async function guardar(categoriaId, fecha, evento) {
  await db.execute(
    `INSERT INTO eventos (categoria_id, fecha, hora, titulo, tipo, lugar)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       hora = VALUES(hora),
       titulo = VALUES(titulo),
       tipo = VALUES(tipo),
       lugar = VALUES(lugar)`,
    [categoriaId, fecha, evento.hora, evento.titulo, evento.tipo, evento.lugar],
  );
}

// Borra el evento de ese día. Devuelve true si había algo que borrar
export async function borrar(categoriaId, fecha) {
  const [resultado] = await db.execute(
    'DELETE FROM eventos WHERE categoria_id = ? AND fecha = ?',
    [categoriaId, fecha],
  );
  return resultado.affectedRows > 0;
}