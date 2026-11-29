// Revisa el body de una alineación. Devuelve el mensaje de error, o null si todo está bien
// body esperado: { formacion_id: 1, asignaciones: [{ numero: 0, jugador_id: 1 }, ...] }
export function validarAlineacion({ formacion_id, asignaciones }) {
  if (!Number.isInteger(formacion_id)) return 'Falta la formación';
  if (!Array.isArray(asignaciones)) return 'Las asignaciones deben ser una lista';
  if (asignaciones.length > 11) return 'No puede haber más de 11 jugadores en la cancha';

  for (const asignacion of asignaciones) {
    const { numero, jugador_id } = asignacion ?? {};
    if (!Number.isInteger(numero) || numero < 0 || numero > 10) return 'Cada puesto debe ser un número del 0 al 10';
    if (!Number.isInteger(jugador_id)) return 'Cada puesto debe tener un jugador';
  }

  // Set = lista que no admite repetidos. Si al pasar a Set se "pierde" alguno, había repetidos
  const numeros = asignaciones.map((a) => a.numero);
  const jugadores = asignaciones.map((a) => a.jugador_id);
  if (new Set(numeros).size !== numeros.length) return 'Hay un puesto repetido';
  if (new Set(jugadores).size !== jugadores.length) return 'Hay un jugador en dos puestos';

  return null;
}