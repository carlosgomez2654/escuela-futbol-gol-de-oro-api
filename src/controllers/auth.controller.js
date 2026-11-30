import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as Usuario from '../models/usuario.model.js';

// POST /api/auth/login   body: { email, password }
export async function login(req, res) {
  const { email, password } = req.body ?? {};

  // 1. Validar que llegaron los datos
  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Escribe tu correo y tu contraseña' });
  }

  try {
    // 2. Buscar el usuario por correo (el correo es UNIQUE)
    const usuario = await Usuario.buscarPorEmail(email.trim());

    // 3. Comparar la contraseña escrita con el hash guardado
    const correcta = usuario && (await bcrypt.compare(password, usuario.password_hash));

    // Mismo mensaje si falla el correo o la contraseña: así no se revela qué correos existen
    if (!correcta) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    // 4. Crear el token con lo mínimo necesario
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || '8h' },
    );

    // 5. Responder con el token y los datos del usuario (SIN el password_hash)
    const { password_hash, ...datosUsuario } = usuario;
    res.json({ token, usuario: datosUsuario });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al iniciar sesión' });
  }
}

// GET /api/auth/yo   (requiere token) → quién soy, con los datos completos
// (el token solo trae id y rol; el resto lo buscamos en la base de datos)
export async function yo(req, res) {
  try {
    const usuario = await Usuario.buscarPorId(req.usuario.id);

    // El token es válido, pero la cuenta ya no existe (por ejemplo, la borraron)
    if (!usuario) {
      return res.status(401).json({ mensaje: 'Tu cuenta ya no existe' });
    }

    res.json({ usuario });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al consultar tu cuenta' });
  }
}