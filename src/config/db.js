import mysql from 'mysql2/promise';

// Un "pool" mantiene varias conexiones abiertas con MySQL y las reutiliza.
// Los datos de conexión vienen del archivo .env (nunca se escriben en el código).
export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  dateStrings: true,    // Las fechas llegan como texto '2026-11-25' (sin líos de zona horaria)
  decimalNumbers: true, // Los DECIMAL llegan como número (85) y no como texto ('85.00')
});