import { db } from '../config/db.js';

// Lista de pagos con el nombre del jugador y del acudiente.
// Filtros opcionales: solo los de un acudiente (por su usuario) y/o por estado
export async function obtener({ usuarioAcudienteId, estado } = {}) {
  let sql = `
    SELECT p.id, p.jugador_id, j.nombre AS jugador, a.nombre AS acudiente,
           p.periodo, p.monto, p.comprobante_url, p.estado, p.creado_en
    FROM pagos p
    JOIN jugadores j  ON p.jugador_id = j.id
    JOIN acudientes a ON j.acudiente_id = a.id`;
  const condiciones = [];
  const valores = [];

  if (usuarioAcudienteId) {
    condiciones.push('a.usuario_id = ?');
    valores.push(usuarioAcudienteId);
  }
  if (estado) {
    condiciones.push('p.estado = ?');
    valores.push(estado);
  }
  if (condiciones.length > 0) {
    sql += ` WHERE ${condiciones.join(' AND ')}`;
  }
  sql += ' ORDER BY p.periodo DESC, p.id DESC';

  const [filas] = await db.execute(sql, valores);
  return filas;
}

// ¿Ya hay un pago Pendiente o Pagado de este jugador para ese mes?
// (si el anterior fue Rechazado, sí puede volver a enviar)
export async function existeActivo(jugadorId, periodo) {
  const [filas] = await db.execute(
    `SELECT id FROM pagos
     WHERE jugador_id = ? AND periodo = ? AND estado IN ('Pendiente', 'Pagado')`,
    [jugadorId, periodo],
  );
  return filas.length > 0;
}

export async function crear({ jugadorId, periodo, monto, comprobanteUrl }) {
  const [resultado] = await db.execute(
    'INSERT INTO pagos (jugador_id, periodo, monto, comprobante_url) VALUES (?, ?, ?, ?)',
    [jugadorId, periodo, monto, comprobanteUrl],
  );
  return resultado.insertId;
}

export async function cambiarEstado(id, estado) {
  const [resultado] = await db.execute('UPDATE pagos SET estado = ? WHERE id = ?', [estado, id]);
  return resultado.affectedRows > 0;
}