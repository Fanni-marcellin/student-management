// backend/src/controllers/enseignantController.js
import prisma from '../lib/prisma.js';
import { ENSEIGNANT_DUPLICATES, sendDuplicateError } from '../utils/owner.js';
import { saveImage, removeImage, withPhotoUrl } from '../utils/images.js';

const trimmed = (body) =>
  Object.fromEntries(Object.entries(body).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));

/** Premier champ en doublon (dans le compte), en ignorant éventuellement l'enseignant `excludeId`. */
async function findDuplicateField(ownerId, values, excludeId) {
  for (const field of ['numeroEns', 'telephone', 'email']) {
    if (!values[field]) continue;
    const where = { ownerId, [field]: values[field] };
    if (excludeId) where.NOT = { id: excludeId };
    if (await prisma.enseignant.findFirst({ where, select: { id: true } })) return field;
  }
  return null;
}

export const getAllEnseignants = async (req, res) => {
  try {
    const enseignants = await prisma.enseignant.findMany({ where: { ownerId: req.user.id }, orderBy: { nomComplet: 'asc' } });
    res.json(enseignants.map(withPhotoUrl));
  } catch (error) {
    console.error('Erreur lors de la récupération des enseignants :', error);
    res.status(500).json({ message: error.message });
  }
};

export const getEnseignantById = async (req, res) => {
  try {
    const enseignant = await prisma.enseignant.findFirst({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!enseignant) return res.status(404).json({ message: 'Enseignant non trouvé' });
    res.json(withPhotoUrl(enseignant));
  } catch (error) {
    console.error("Erreur lors de la récupération de l'enseignant :", error);
    res.status(500).json({ message: error.message });
  }
};

export const createEnseignant = async (req, res) => {
  let photoId = null;
  try {
    const { numeroEns, nomComplet, adresse, email, telephone } = trimmed(req.body);

    if (!numeroEns || !nomComplet || !adresse || !email || !telephone) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
    }

    const ownerId = req.user.id;
    const dup = await findDuplicateField(ownerId, { numeroEns, telephone, email });
    if (dup) return res.status(409).json({ message: ENSEIGNANT_DUPLICATES[dup], field: dup });

    photoId = await saveImage(req.file);

    const enseignant = await prisma.enseignant.create({
      data: { ownerId, numeroEns, nomComplet, adresse, email, telephone, photo: photoId },
    });

    res.status(201).json(withPhotoUrl(enseignant));
  } catch (error) {
    console.error('Erreur création enseignant :', error);
    await removeImage(photoId);
    if (sendDuplicateError(error, res, ENSEIGNANT_DUPLICATES)) return;
    res.status(400).json({ message: error.message });
  }
};

export const updateEnseignant = async (req, res) => {
  let newPhotoId = null;
  try {
    const { id } = req.params;
    const { numeroEns, nomComplet, adresse, email, telephone } = trimmed(req.body);

    const old = await prisma.enseignant.findFirst({ where: { id, ownerId: req.user.id } });
    if (!old) return res.status(404).json({ message: 'Enseignant non trouvé' });

    const dup = await findDuplicateField(req.user.id, { numeroEns, telephone, email }, id);
    if (dup) return res.status(409).json({ message: ENSEIGNANT_DUPLICATES[dup], field: dup });

    newPhotoId = await saveImage(req.file);

    const enseignant = await prisma.enseignant.update({
      where: { id },
      data: { numeroEns, nomComplet, adresse, email, telephone, photo: newPhotoId || old.photo },
    });
    if (newPhotoId) await removeImage(old.photo);

    res.json(withPhotoUrl(enseignant));
  } catch (error) {
    await removeImage(newPhotoId);
    if (sendDuplicateError(error, res, ENSEIGNANT_DUPLICATES)) return;
    res.status(400).json({ message: error.message });
  }
};

export const deleteEnseignant = async (req, res) => {
  try {
    const { id } = req.params;
    const enseignant = await prisma.enseignant.findFirst({ where: { id, ownerId: req.user.id } });
    if (!enseignant) return res.status(404).json({ message: 'Enseignant non trouvé' });

    await prisma.cahierTexte.deleteMany({ where: { enseignantId: id, ownerId: req.user.id } });
    await prisma.enseignant.delete({ where: { id } });
    await removeImage(enseignant.photo);

    res.json({ message: 'Enseignant supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
