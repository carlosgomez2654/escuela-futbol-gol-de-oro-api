import { db } from '../config/db.js';

// Busca un usuario por correo, junto con la persona a la que pertenece la cuenta
// (profesor, acudiente o jugador). El admin no tiene persona: esos datos quedan en NULL.
// Datos de la cuenta + la persona a la que pertenece (profesor, acudiente o jugador).
// El admin no tiene persona: esos datos quedan en NULL.
const SELECT_USUARIO = `
  SELECT u.id, u.email, u.password_hash, u.rol,
         COALESCE(p.nombre, a.nombre, j.nombre, 'Administrador') AS nombre,
         p.id AS profesor_id,
         a.id AS acudiente_id,
         j.id AS jugador_id
  FROM usuarios u
  LEFT JOIN profesores p ON p.usuario_id = u.id
  LEFT JOIN acudientes a ON a.usuario_id = u.id
  LEFT JOIN jugadores  j ON j.usuario_id = u.id`;

// Busca UN usuario por el campo que le digan ('u.email' o 'u.id').
// (campo lo escribimos nosotros, nunca viene del usuario; el valor va con ?)
async function buscar(campo, valor) {
  const [filas] = await db.execute(`${SELECT_USUARIO} WHERE ${campo} = ?`, [valor]);
  const usuario = filas[0];
  if (!usuario) return null;

  // Un padre puede tener varios hijos: guardamos sus ids en una lista
  usuario.hijos_ids = [];
  if (usuario.acudiente_id) {
    const [hijos] = await db.execute(
      'SELECT id FROM jugadores WHERE acudiente_id = ? ORDER BY id',
      [usuario.acudiente_id],
    );
    usuario.hijos_ids = hijos.map((hijo) => hijo.id);
  }

  return usuario;
}

// Para el login: CON password_hash (hace falta para comparar)
export function buscarPorEmail(email) {
  return buscar('u.email', email);
}

// Para /auth/yo: SIN password_hash
export async function buscarPorId(id) {
  const usuario = await buscar('u.id', id);
  if (!usuario) return null;

  const { password_hash, ...perfil } = usuario;
  return perfil;
}

// Todos los usuarios (SIN la contraseña, nunca se envía)
export async function obtenerTodos() {
  const [filas] = await db.execute(
    'SELECT id, email, rol, creado_en FROM usuarios ORDER BY id',
  );
  return filas;
}