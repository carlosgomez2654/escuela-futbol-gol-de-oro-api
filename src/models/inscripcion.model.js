import { db } from '../config/db.js';

// Guarda una inscripción nueva. Devuelve el id que le dio MySQL
export async function crear(datos) {
  const [resultado] = await db.execute(
    `INSERT INTO inscripciones (nombre_acudiente, whatsapp, email, nombre_nino, rango_edad, comentarios)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [datos.nombre_acudiente, datos.whatsapp, datos.email, datos.nombre_nino, datos.rango_edad, datos.comentarios],
  );
  return resultado.insertId;
}

// Todas las inscripciones (las más nuevas primero). Si mandan estado, filtra por él
export async function obtenerTodas(estado) {
  if (estado) {
    const [filas] = await db.execute(
      'SELECT * FROM inscripciones WHERE estado = ? ORDER BY creado_en DESC, id DESC',
      [estado],
    );
    return filas;
  }

  const [filas] = await db.execute('SELECT * FROM inscripciones ORDER BY creado_en DESC, id DESC');
  return filas;
}

// Cambia el estado. Devuelve true si la inscripción existía
export async function cambiarEstado(id, estado) {
  const [resultado] = await db.execute(
    'UPDATE inscripciones SET estado = ? WHERE id = ?',
    [estado, id],
  );
  return resultado.affectedRows > 0;
}