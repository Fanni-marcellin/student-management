import { isObjectId } from '../utils/validators.js';

/** Évite les erreurs Prisma (P2023) quand l'identifiant n'est pas un ObjectId MongoDB. */
export function validateId(req, res, next) {
  if (!isObjectId(req.params.id)) return res.status(404).json({ message: 'Identifiant invalide' });
  next();
}
