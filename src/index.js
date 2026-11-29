import express from 'express';
import cors from 'cors';
import categoriasRoutes from './routes/categorias.routes.js';
import authRoutes from './routes/auth.routes.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import inscripcionesRoutes from './routes/inscripciones.routes.js';
import pagosRoutes from './routes/pagos.routes.js';

const app = express();

app.use(cors());          // Permite que el frontend (otro puerto) le haga peticiones
app.use(express.json());  // Permite recibir datos en formato JSON

// Ruta de prueba: ¿el servidor está vivo?
app.get('/api/salud', (req, res) => {
  res.json({ estado: 'ok' });
});

// Cada grupo de rutas en su propio archivo
app.use('/api/categorias', categoriasRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/inscripciones', inscripcionesRoutes);
app.use('/api/pagos', pagosRoutes);

// Los comprobantes subidos se pueden ver en http://localhost:3000/uploads/comprobantes/...
app.use('/uploads', express.static('uploads'));
const PUERTO = Number(process.env.PORT) || 3000;

app.listen(PUERTO, () => {
  console.log(`✅ Servidor escuchando en http://localhost:${PUERTO}`);
});