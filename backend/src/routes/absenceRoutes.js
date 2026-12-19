// backend/src/routes/absenceRoutes.js
import express from 'express';
import {
  getAllAbsences,
  getAbsenceById,
  createAbsence,
  deleteAbsence,
  getAbsencesByNiveau,
  getAbsenceStats
} from '../controllers/absenceController.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/', getAllAbsences);
router.get('/niveau/:niveau', getAbsencesByNiveau);
router.get('/stats', getAbsenceStats);
router.get('/:id', validateId, getAbsenceById);
router.post('/', createAbsence);
router.delete('/:id', validateId, deleteAbsence);

export default router;
