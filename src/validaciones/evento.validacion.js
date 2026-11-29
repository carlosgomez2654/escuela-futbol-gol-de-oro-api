const TIPOS = ['Entrenamiento', 'Partido', 'Torneo', 'Reunión'];

// "2026-11-26" → true      "2026-02-30" → false
export function esFechaValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  // Si la fecha no existe (30 de febrero), JavaScript la "corre" al mes siguiente
  // y ya no coincide con el texto original
  const fechaReal = new Date(`${fecha}T00:00:00Z`);
  return !isNaN(fechaReal) && fechaReal.toISOString().slice(0, 10) === fecha;
}

// Revisa los datos de un evento. Devuelve el mensaje de error, o null si todo está bien
export function validarEvento({ titulo, tipo, hora, lugar }) {
  if (!titulo?.trim() || !lugar?.trim()) return 'El título y el lugar son obligatorios';
  if (titulo.trim().length > 100 || lugar.trim().length > 100) return 'El título y el lugar no pueden pasar de 100 letras';
  if (!TIPOS.includes(tipo)) return `El tipo debe ser: ${TIPOS.join(', ')}`;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora ?? '')) return 'La hora debe tener el formato HH:MM (por ejemplo 16:00)';
  return null;
}