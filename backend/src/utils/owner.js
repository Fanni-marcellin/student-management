// Aides pour l'isolation des données par compte (chaque utilisateur ne voit que ses données).
import prisma from '../lib/prisma.js';

export const ownerOf = (req) => req.user.id;

/** Étudiant appartenant au compte, ou null. */
export const findOwnedEtudiant = (req, id, args = {}) =>
  id ? prisma.etudiant.findFirst({ where: { id, ownerId: req.user.id }, ...args }) : null;

/** Enseignant appartenant au compte, ou null. */
export const findOwnedEnseignant = (req, id, args = {}) =>
  id ? prisma.enseignant.findFirst({ where: { id, ownerId: req.user.id }, ...args }) : null;

/**
 * Traduit une erreur Prisma P2002 (doublon) en réponse 409 `{ message, field }`.
 * `labels` : { champ: 'message français' }. Renvoie true si la réponse a été envoyée.
 */
export function sendDuplicateError(error, res, labels) {
  if (error?.code !== 'P2002') return false;
  const target = [error.meta?.target].flat().filter(Boolean).join(' ');
  const field = Object.keys(labels).find((name) => target.includes(name));
  res.status(409).json({
    message: (field && labels[field]) || 'Cette valeur existe déjà',
    ...(field && { field }),
  });
  return true;
}

export const ETUDIANT_DUPLICATES = {
  numeroInscription: "Un étudiant avec ce numéro d'inscription existe déjà",
  cin: 'Un étudiant avec ce CIN existe déjà',
  email: 'Un étudiant avec cet email existe déjà',
  telephone: 'Un étudiant avec ce numéro de téléphone existe déjà',
};

export const ENSEIGNANT_DUPLICATES = {
  numeroEns: "Un enseignant avec ce numéro d'enseignant existe déjà",
  email: 'Un enseignant avec cet email existe déjà',
  telephone: 'Un enseignant avec ce numéro de téléphone existe déjà',
};

/**
 * Handler générique GET /exists?field=&value=&excludeId= (liste blanche de champs, limité au compte).
 */
export const existsHandler = (model, allowedFields) => async (req, res) => {
  try {
    const field = String(req.query.field || '');
    const value = String(req.query.value ?? '').trim();
    const excludeId = String(req.query.excludeId || '');
    if (!allowedFields.includes(field)) {
      return res.status(400).json({ message: `Champ non autorisé (${allowedFields.join(', ')})`, field: 'field' });
    }
    if (!value) return res.json({ exists: false });

    const where = { ownerId: req.user.id, [field]: value };
    if (/^[a-f\d]{24}$/i.test(excludeId)) where.NOT = { id: excludeId };
    const found = await prisma[model].findFirst({ where, select: { id: true } });
    res.json({ exists: Boolean(found) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
