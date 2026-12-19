// backend/src/routes/etudiantRoutes.js
import express from 'express';
import {
  getAllEtudiants,
  getEtudiantById,
  createEtudiant,
  updateEtudiant,
  deleteEtudiant
} from '../controllers/etudiantController.js';
import { existsHandler } from '../utils/owner.js';
import { upload } from '../middleware/upload.js';
import { validateId } from '../middleware/validateId.js';

const router = express.Router();

router.get('/', getAllEtudiants);
// Doit rester AVANT '/:id'
router.get('/exists', existsHandler('etudiant', ['numeroInscription', 'cin', 'email']));
router.get('/:id', validateId, getEtudiantById);
router.post('/', upload.single('photo'), createEtudiant);
router.put('/:id', validateId, upload.single('photo'), updateEtudiant);
router.delete('/:id', validateId, deleteEtudiant);

export default router;
