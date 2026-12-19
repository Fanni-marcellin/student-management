// backend/src/routes/cahierTexteRoutes.js
import express from 'express';
import {
  getAllCahiersTexte,
  getCahierTexteById,
  createCahierTexte,
  updateCahierTexte,
  deleteCahierTexte,
  getCahiersTexteByNiveau
} from '../controllers/cahierTexteController.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/', getAllCahiersTexte);
router.get('/niveau/:niveau', getCahiersTexteByNiveau);
router.get('/:id', validateId, getCahierTexteById);
router.post('/', createCahierTexte);
router.put('/:id', validateId, updateCahierTexte);
router.delete('/:id', validateId, deleteCahierTexte);

export default router;
