// backend/src/routes/imageRoutes.js — sert les photos stockées dans MongoDB
import express from 'express';
import prisma from '../lib/prisma.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/:id', validateId, async (req, res) => {
  try {
    const image = await prisma.image.findUnique({ where: { id: req.params.id } });
    if (!image) return res.status(404).json({ message: 'Image introuvable' });

    res.set({
      'Content-Type': image.contentType,
      // L'id change à chaque nouvelle photo : le cache peut donc être long.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    res.send(Buffer.from(image.data));
  } catch (error) {
    console.error('Erreur image :', error);
    res.status(500).json({ message: 'Erreur interne du serveur' });
  }
});

export default router;
