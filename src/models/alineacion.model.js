import { db } from '../config/db.js';

// La alineación de una categoría: su formación (con las coordenadas de cada puesto)
// y qué jugador está en cada puesto
export async function obtenerPorCategoria(categoriaId) {
  // 1. La alineación y su formación
  const [alineaciones] = await db.execute(
    `SELECT al.id, f.id AS formacion_id, f.nombre AS formacion, f.descripcion
     FROM alineaciones al
     JOIN formaciones f ON al.formacion_id = f.id
     WHERE al.categoria_id = ?`,
    [categoriaId],
  );
  const alineacion = alineaciones[0];
  if (!alineacion) return null;

  // 2. Los puestos de esa formación (para dibujar la cancha)
  const [puestos] = await db.execute(
    `SELECT fp.numero, p.codigo, p.nombre, fp.pos_y, fp.pos_x
     FROM formacion_posiciones fp
     JOIN posiciones p ON fp.posicion_id = p.id
     WHERE fp.formacion_id = ?
     ORDER BY fp.numero`,
    [alineacion.formacion_id],
  );

  // 3. Quién ocupa cada puesto
  const [asignaciones] = await db.execute(
    `SELECT numero, jugador_id
     FROM asignaciones
     WHERE alineacion_id = ?
     ORDER BY numero`,
    [alineacion.id],
  );

  return { ...alineacion, puestos, asignaciones };
}

// ¿Existe esta formación?
export async function existeFormacion(formacionId) {
  const [filas] = await db.execute('SELECT id FROM formaciones WHERE id = ?', [formacionId]);
  return filas.length > 0;
}

// Guarda la alineación completa de una categoría EN UNA TRANSACCIÓN:
// o se guardan todos los pasos, o no se guarda ninguno
export async function guardar(categoriaId, formacionId, asignaciones) {
  // Pedimos UNA conexión del pool: todos los pasos deben ir por la misma
  const conexion = await db.getConnection();

  try {
    await conexion.beginTransaction();

    // 1. Crear la alineación de la categoría, o cambiarle la formación si ya existía
    await conexion.execute(
      `INSERT INTO alineaciones (categoria_id, formacion_id)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE formacion_id = VALUES(formacion_id)`,
      [categoriaId, formacionId],
    );

    // 2. Averiguar su id (lo necesitamos para las asignaciones)
    const [filas] = await conexion.execute(
      'SELECT id FROM alineaciones WHERE categoria_id = ?',
      [categoriaId],
    );
    const alineacionId = filas[0].id;

    // 3. Borrar las asignaciones viejas...
    await conexion.execute('DELETE FROM asignaciones WHERE alineacion_id = ?', [alineacionId]);

    // 4. ...e insertar las nuevas
    for (const { numero, jugador_id } of asignaciones) {
      await conexion.execute(
        'INSERT INTO asignaciones (alineacion_id, numero, jugador_id) VALUES (?, ?, ?)',
        [alineacionId, numero, jugador_id],
      );
    }

    // ✅ Todo salió bien: se guardan los cambios de verdad
    await conexion.commit();
  } catch (error) {
    // ❌ Algo falló: se deshace TODO lo que se hizo desde beginTransaction
    await conexion.rollback();
    throw error; // el controlador se encarga de responder el 500
  } finally {
    // Pase lo que pase, devolvemos la conexión al pool (UNA sola vez)
    conexion.release();
  }
}