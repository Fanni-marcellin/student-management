// backend/src/routes/enseignantRoutes.js
import express from 'express';
import {
  getAllEnseignants,
  getEnseignantById,
  createEnseignant,
  updateEnseignant,
  deleteEnseignant
} from '../controllers/enseignantController.js';
import { existsHandler } from '../utils/owner.js';
import { upload } from '../middleware/upload.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/', getAllEnseignants);
// Doit rester AVANT '/:id'
router.get('/exists', existsHandler('enseignant', ['numeroEns', 'email']));
router.get('/:id', validateId, getEnseignantById);
router.post('/', upload.single('photo'), createEnseignant);
router.put('/:id', validateId, upload.single('photo'), updateEnseignant);
router.delete('/:id', validateId, deleteEnseignant);

export default router;
