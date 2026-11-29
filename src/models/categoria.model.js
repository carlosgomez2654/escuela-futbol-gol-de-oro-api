import { db } from '../config/db.js';

// MODELO: solo habla con la base de datos (las consultas SQL viven aquí)

export async function obtenerTodas() {
  const [filas] = await db.execute(`
    SELECT c.id, c.nombre, c.edad_min, c.edad_max, p.nombre AS profesor
    FROM categorias c
    LEFT JOIN profesores p ON c.profesor_id = p.id
    ORDER BY c.edad_min
  `);
  return filas;
}

export async function obtenerPorId(id) {
  const [filas] = await db.execute(
    `SELECT c.id, c.nombre, c.edad_min, c.edad_max, p.nombre AS profesor
     FROM categorias c
     LEFT JOIN profesores p ON c.profesor_id = p.id
     WHERE c.id = ?`,
    [id],
  );
  return filas[0] ?? null; // Si no existe, devuelve null
}

// ¿Esta categoría la dirige el profesor que tiene esta cuenta de usuario?
export async function esDelProfesor(categoriaId, usuarioId) {
  const [filas] = await db.execute(
    `SELECT c.id
     FROM categorias c
     JOIN profesores p ON c.profesor_id = p.id
     WHERE c.id = ? AND p.usuario_id = ?`,
    [categoriaId, usuarioId],
  );
  return filas.length > 0;
}