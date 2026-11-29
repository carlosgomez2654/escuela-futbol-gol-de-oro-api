const RANGOS_EDAD = ['6-8', '9-11', '12-15'];

// Limpia los datos del formulario y los revisa.
// Devuelve { error } si algo está mal, o { datos } ya limpios si todo está bien
export function validarInscripcion(body) {
  const datos = {
    nombre_acudiente: body.nombre_acudiente?.trim() ?? '',
    // Quitamos espacios, guiones y paréntesis: "310 123-4567" → "3101234567"
    whatsapp: String(body.whatsapp ?? '').replace(/[\s()-]/g, ''),
    email: body.email?.trim().toLowerCase() ?? '',
    nombre_nino: body.nombre_nino?.trim() ?? '',
    rango_edad: body.rango_edad,
    // Opcional: si viene vacío se guarda NULL
    comentarios: body.comentarios?.trim() || null,
  };

  if (!datos.nombre_acudiente || !datos.nombre_nino) {
    return { error: 'El nombre del acudiente y el del niño/a son obligatorios' };
  }
  if (datos.nombre_acudiente.length > 100 || datos.nombre_nino.length > 100) {
    return { error: 'Los nombres no pueden pasar de 100 letras' };
  }
  // Celular colombiano: empieza por 3 y tiene 10 dígitos
  if (!/^3\d{9}$/.test(datos.whatsapp)) {
    return { error: 'El WhatsApp debe ser un celular de 10 dígitos (por ejemplo 3001234567)' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email) || datos.email.length > 100) {
    return { error: 'El correo no es válido' };
  }
  if (!RANGOS_EDAD.includes(datos.rango_edad)) {
    return { error: `El rango de edad debe ser: ${RANGOS_EDAD.join(', ')}` };
  }
  if (datos.comentarios && datos.comentarios.length > 1000) {
    return { error: 'Los comentarios no pueden pasar de 1000 letras' };
  }

  return { datos };
}