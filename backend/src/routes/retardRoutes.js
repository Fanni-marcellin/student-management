// backend/src/routes/retardRoutes.js
import express from 'express';
import {
  getAllRetards,
  getRetardById,
  createRetard,
  updateRetard,
  deleteRetard,
  getRetardsByNiveau,
  getRetardStats
} from '../controllers/retardController.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/', getAllRetards);
router.get('/niveau/:niveau', getRetardsByNiveau);
router.get('/stats', getRetardStats);
router.get('/:id', validateId, getRetardById);
router.post('/', createRetard);
router.put('/:id', validateId, updateRetard);
router.delete('/:id', validateId, deleteRetard);

export default router;
