import express from 'express';
import path from 'path';
import mongoose from 'mongoose';
import { connectDB } from './config/database';
import { logger } from './utils/logger';
import userRoutes from './routes/users';
import houseRoutes from './routes/houses';

const app = express();
const PORT = process.env.PORT || 3000;

// ── Archivos estáticos ──────────────────────────────────────────────────────

// nav.js — sistema central de navegación (debe ir ANTES de express.static genérico)
app.use('/nav.js', express.static(path.join(__dirname, '..', 'public', 'nav.js')));

// Carpeta public (CSS, imágenes, etc.)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Pantallas estáticas — la carpeta "screens" del repo se sirve como /screens-static
app.use('/screens-static', express.static(path.join(__dirname, '..', 'Rehogar', 'screens')));

// Conectar a MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/houses', houseRoutes);

// Frontend routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/gallery', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/gallery.html'));
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Fallback: cualquier ruta no encontrada → index.html (SPA-like)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  logger.info(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  logger.info(`📱 Galería: http://localhost:${PORT}/gallery`);
  logger.info(`💚 Health: http://localhost:${PORT}/health`);
  logger.info(`📡 API: http://localhost:${PORT}/api`);
  console.log(`\n✨ Servidor listo! ✨`);
});