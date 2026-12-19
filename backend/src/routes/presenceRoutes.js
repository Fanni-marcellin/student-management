// backend/src/routes/presenceRoutes.js
import express from 'express';
import {
  getAllPresences,
  getPresenceById,
  createPresenceForStudent,
  updatePresence,
  deletePresence,
  getPresencesByNiveau,
  getPresenceStats,
  updateHeureEntree,
  getHeureEntree
} from '../controllers/presenceController.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/', getAllPresences);
router.get('/niveau/:niveau', getPresencesByNiveau);
router.get('/stats', getPresenceStats);

// Heures d'entrée (déclarées avant les routes « /:id »)
router.get('/heures-entree/all', getHeureEntree);
router.post('/heures-entree/update', updateHeureEntree);

router.get('/:id', validateId, getPresenceById);
router.post('/', createPresenceForStudent);
router.put('/:id', validateId, updatePresence);
router.delete('/:id', validateId, deletePresence);

export default router;
