// backend/src/routes/authRoutes.js
import express from 'express';
import {
  register,
  login,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  me,
  updateProfile,
  changePassword,
  updateAvatar,
  deleteAvatar,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Publiques
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.get('/reset-password/:token', verifyResetToken);
router.post('/reset-password', resetPassword);

// Utilisateur connecté
router.get('/me', requireAuth, me);
router.put('/profile', requireAuth, updateProfile);
router.put('/password', requireAuth, changePassword);
router.put('/avatar', requireAuth, upload.single('photo'), updateAvatar);
router.delete('/avatar', requireAuth, deleteAvatar);

export default router;
