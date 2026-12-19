// backend/src/server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import prisma from './lib/prisma.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import presenceRoutes from './routes/presenceRoutes.js';
import etudiantRoutes from './routes/etudiantRoutes.js';
import retardRoutes from './routes/retardRoutes.js';
import enseignantRoutes from './routes/enseignantRoutes.js';
import cahierTexteRoutes from './routes/cahierTexteRoutes.js';
import absenceRoutes from './routes/absenceRoutes.js';
import { logMailConfig } from './utils/mailer.js';
import { dropLegacyIndexes } from './utils/legacyIndexes.js';

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET manquant (voir backend/.env.example)');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL manquant (voir backend/.env.example)');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // Railway se trouve derrière un proxy

// Origines autorisées : CLIENT_URL, plusieurs valeurs possibles séparées par des virgules.
// Avec les « rewrites » Vercel (voir frontend/vercel.json) le navigateur appelle le même domaine,
// CORS n'intervient alors pas ; il reste utile pour le développement et les appels directs.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error('Origine non autorisée par CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '5mb' })); // la signature du cahier de texte est une image en base64

app.get('/health', async (req, res) => {
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    res.json({ status: 'ok' });
  } catch (error) {
    res.status(503).json({ status: 'error', message: 'Base de données injoignable' });
  }
});

// Publiques
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);

// Protégées : jeton JWT obligatoire
app.use('/api/presences', requireAuth, presenceRoutes);
app.use('/api/etudiants', requireAuth, etudiantRoutes);
app.use('/api/retards', requireAuth, retardRoutes);
app.use('/api/enseignants', requireAuth, enseignantRoutes);
app.use('/api/cahiers-texte', requireAuth, cahierTexteRoutes);
app.use('/api/absences', requireAuth, absenceRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3227;
const server = app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur le port ${PORT}`);
  logMailConfig();
  dropLegacyIndexes();
});

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
