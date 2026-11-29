import jwt from 'jsonwebtoken';

// 1. ¿Trae un token válido? → si no, 401 (no ha iniciado sesión)
export function verificarToken(req, res, next) {
  const cabecera = req.headers.authorization ?? '';   // "Bearer eyJhbGci..."
  const [tipo, token] = cabecera.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión' });
  }

  try {
    // Si el token fue alterado o ya venció, jwt.verify lanza un error
    req.usuario = jwt.verify(token, process.env.JWT_SECRET); // { id, rol, ... }
    next(); // ✅ puede pasar a la ruta
  } catch {
    return res.status(401).json({ mensaje: 'Tu sesión venció, vuelve a iniciar sesión' });
  }
}

// 2. ¿Su rol tiene permiso? → si no, 403 (no autorizado)
//    Se usa así: permitirRoles('admin') o permitirRoles('admin', 'profesor')
export function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para hacer esto' });
    }
    next();
  };
}