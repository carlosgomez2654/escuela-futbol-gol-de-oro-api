import fs from 'node:fs/promises';
import * as Pago from '../models/pago.model.js';
import * as Jugador from '../models/jugador.model.js';

const ESTADOS = ['Pendiente', 'Pagado', 'Rechazado'];

// Si algo sale mal DESPUÉS de que multer guardó el archivo, lo borramos
// para no llenar el disco de comprobantes que no quedaron en la base de datos
async function borrarArchivo(archivo) {
  if (archivo) {
    await fs.unlink(archivo.path).catch(() => {});
  }
}

// GET /api/pagos?estado=Pendiente
// - admin: todos los pagos
// - padre: SOLO los de sus hijos
export async function listar(req, res) {
  const { estado } = req.query;

  if (estado && !ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: `El estado debe ser: ${ESTADOS.join(', ')}` });
  }

  // El filtro sale del TOKEN, no de lo que mande el usuario: un padre no puede pedir pagos ajenos
  const usuarioAcudienteId = req.usuario.rol === 'padre' ? req.usuario.id : undefined;

  try {
    const pagos = await Pago.obtener({ usuarioAcudienteId, estado });
    res.json(pagos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar los pagos' });
  }
}

// POST /api/pagos   (solo padre)
// multipart/form-data: jugador_id, periodo ("2026-11"), monto, comprobante (archivo)
export async function crear(req, res) {
  const archivo = req.file; // lo dejó multer
  const jugadorId = Number(req.body.jugador_id);
  const monto = Number(req.body.monto);
  const periodoTexto = req.body.periodo ?? '';

  // 1. Validaciones
  let error = null;
  if (!archivo) error = 'Debes adjuntar el comprobante';
  else if (!Number.isInteger(jugadorId)) error = 'Falta el jugador';
  else if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(periodoTexto)) error = 'El periodo debe tener el formato AAAA-MM (por ejemplo 2026-11)';
  else if (!Number.isInteger(monto) || monto <= 0 || monto > 10000000) error = 'El monto debe ser un número entero mayor que 0';

  if (error) {
    await borrarArchivo(archivo);
    return res.status(400).json({ mensaje: error });
  }

  const periodo = `${periodoTexto}-01`; // en la base de datos el periodo es el día 1 del mes

  try {
    // 2. ¿El jugador es hijo de este padre?
    if (!(await Jugador.esHijoDe(jugadorId, req.usuario.id))) {
      await borrarArchivo(archivo);
      return res.status(403).json({ mensaje: 'Solo puedes registrar pagos de tus hijos' });
    }

    // 3. ¿Ya pagó ese mes (o está esperando revisión)?
    if (await Pago.existeActivo(jugadorId, periodo)) {
      await borrarArchivo(archivo);
      return res.status(409).json({ mensaje: 'Ya hay un pago pendiente o aprobado para ese mes' });
    }

    // 4. Guardar
    const comprobanteUrl = `/uploads/comprobantes/${archivo.filename}`;
    const id = await Pago.crear({ jugadorId, periodo, monto, comprobanteUrl });

    res.status(201).json({ mensaje: 'Pago enviado, el administrador lo revisará', id, comprobante_url: comprobanteUrl });
  } catch (error) {
    console.error(error);
    await borrarArchivo(archivo);
    res.status(500).json({ mensaje: 'Error al registrar el pago' });
  }
}

// PATCH /api/pagos/4/estado   body: { estado: 'Pagado' }   (solo admin)
export async function cambiarEstado(req, res) {
  const { estado } = req.body ?? {};

  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: `El estado debe ser: ${ESTADOS.join(', ')}` });
  }

  try {
    const existia = await Pago.cambiarEstado(req.params.id, estado);

    if (!existia) {
      return res.status(404).json({ mensaje: 'El pago no existe' });
    }

    res.json({ mensaje: `Pago marcado como ${estado}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al cambiar el estado del pago' });
  }
}