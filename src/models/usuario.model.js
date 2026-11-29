import { db } from '../config/db.js';

// Busca un usuario por correo, junto con la persona a la que pertenece la cuenta
// (profesor, acudiente o jugador). El admin no tiene persona: esos datos quedan en NULL.
export async function buscarPorEmail(email) {
  const [filas] = await db.execute(
    `SELECT u.id, u.email, u.password_hash, u.rol,
            COALESCE(p.nombre, a.nombre, j.nombre, 'Administrador') AS nombre,
            p.id AS profesor_id,
            a.id AS acudiente_id,
            j.id AS jugador_id
     FROM usuarios u
     LEFT JOIN profesores p ON p.usuario_id = u.id
     LEFT JOIN acudientes a ON a.usuario_id = u.id
     LEFT JOIN jugadores  j ON j.usuario_id = u.id
     WHERE u.email = ?`,
    [email],
  );
  return filas[0] ?? null;
}

// Todos los usuarios (SIN la contraseña, nunca se envía)
export async function obtenerTodos() {
  const [filas] = await db.execute(
    'SELECT id, email, rol, creado_en FROM usuarios ORDER BY id',
  );
  return filas;
}