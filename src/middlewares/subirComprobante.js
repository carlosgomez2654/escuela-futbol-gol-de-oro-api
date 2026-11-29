import multer from 'multer';
import { randomUUID } from 'node:crypto';

// Tipos de archivo permitidos → extensión con la que se guardan
const TIPOS_PERMITIDOS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const subir = multer({
  // Dónde y con qué nombre se guarda el archivo
  storage: multer.diskStorage({
    destination: 'uploads/comprobantes',
    // Nombre aleatorio: no se puede adivinar ni pisa otro archivo
    filename: (req, archivo, cb) => cb(null, randomUUID() + TIPOS_PERMITIDOS[archivo.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // máximo 5 MB
  fileFilter: (req, archivo, cb) => {
    if (TIPOS_PERMITIDOS[archivo.mimetype]) {
      cb(null, true); // ✅ se acepta
    } else {
      cb(new Error('El comprobante debe ser una imagen (JPG, PNG, WEBP) o un PDF'));
    }
  },
}).single('comprobante'); // un solo archivo, en el campo "comprobante"

// Envolvemos multer para responder sus errores con un 400 claro
export function subirComprobante(req, res, next) {
  subir(req, res, (error) => {
    if (error?.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ mensaje: 'El archivo no puede pesar más de 5 MB' });
    }
    if (error) {
      return res.status(400).json({ mensaje: error.message });
    }
    next();
  });
}