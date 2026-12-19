// backend/src/controllers/etudiantController.js
import prisma from '../lib/prisma.js';
import { ETUDIANT_DUPLICATES, sendDuplicateError } from '../utils/owner.js';
import { saveImage, removeImage, withPhotoUrl } from '../utils/images.js';

const trimmed = (body) =>
  Object.fromEntries(Object.entries(body).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));

/** Premier champ en doublon (dans le compte), en ignorant éventuellement l'étudiant `excludeId`. */
async function findDuplicateField(ownerId, values, excludeId) {
  for (const field of ['cin', 'numeroInscription', 'telephone', 'email']) {
    if (!values[field]) continue;
    const where = { ownerId, [field]: values[field] };
    if (excludeId) where.NOT = { id: excludeId };
    if (await prisma.etudiant.findFirst({ where, select: { id: true } })) return field;
  }
  return null;
}

export const getAllEtudiants = async (req, res) => {
  try {
    const etudiants = await prisma.etudiant.findMany({ where: { ownerId: req.user.id }, orderBy: { nomComplet: 'asc' } });
    res.json(etudiants.map(withPhotoUrl));
  } catch (error) {
    console.error('Erreur lors de la récupération des étudiants :', error);
    res.status(500).json({ message: error.message });
  }
};

export const getEtudiantById = async (req, res) => {
  try {
    const etudiant = await prisma.etudiant.findFirst({ where: { id: req.params.id, ownerId: req.user.id } });
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });
    res.json(withPhotoUrl(etudiant));
  } catch (error) {
    console.error("Erreur lors de la récupération de l'étudiant :", error);
    res.status(500).json({ message: error.message });
  }
};

export const createEtudiant = async (req, res) => {
  let photoId = null;
  try {
    const { numeroInscription, nomComplet, cin, niveau, telephone, email } = trimmed(req.body);

    if (!numeroInscription || !nomComplet || !cin || !niveau || !email || !telephone) {
      return res.status(400).json({ message: 'Tous les champs sont obligatoires' });
    }

    // Vérification séparée pour chaque champ unique (messages précis)
    const ownerId = req.user.id;
    const dup = await findDuplicateField(ownerId, { cin, numeroInscription, telephone, email });
    if (dup) return res.status(409).json({ message: ETUDIANT_DUPLICATES[dup], field: dup });

    photoId = await saveImage(req.file);

    const etudiant = await prisma.etudiant.create({
      data: { ownerId, numeroInscription, nomComplet, cin, niveau, email, telephone, photo: photoId },
    });

    // Enregistrement de présence initial pour le nouvel étudiant
    await prisma.presence.create({
      data: {
        ownerId,
        etudiantId: etudiant.id,
        niveau: etudiant.niveau,
        statut: 'NULL',
        date: new Date(),
        matiere: 'Default Matiere',
      },
    });

    res.status(201).json(withPhotoUrl(etudiant));
  } catch (error) {
    console.error('Erreur création étudiant :', error);
    await removeImage(photoId);
    if (sendDuplicateError(error, res, ETUDIANT_DUPLICATES)) return;
    res.status(400).json({ message: error.message });
  }
};

export const updateEtudiant = async (req, res) => {
  let newPhotoId = null;
  try {
    const { id } = req.params;
    const { numeroInscription, nomComplet, cin, niveau, email, telephone } = trimmed(req.body);

    const old = await prisma.etudiant.findFirst({ where: { id, ownerId: req.user.id } });
    if (!old) return res.status(404).json({ message: 'Étudiant non trouvé' });

    const dup = await findDuplicateField(req.user.id, { cin, numeroInscription, telephone, email }, id);
    if (dup) return res.status(409).json({ message: ETUDIANT_DUPLICATES[dup], field: dup });

    newPhotoId = await saveImage(req.file);

    const etudiant = await prisma.etudiant.update({
      where: { id },
      data: {
        numeroInscription,
        nomComplet,
        cin,
        niveau,
        email,
        telephone,
        photo: newPhotoId || old.photo,
      },
    });
    if (newPhotoId) await removeImage(old.photo);

    // Le niveau est dupliqué dans les présences et les retards : on le synchronise.
    await prisma.presence.updateMany({ where: { etudiantId: etudiant.id }, data: { niveau: etudiant.niveau } });
    await prisma.retard.updateMany({ where: { etudiantId: etudiant.id }, data: { niveau: etudiant.niveau } });
    await prisma.absence.updateMany({ where: { etudiantId: etudiant.id }, data: { niveau: etudiant.niveau } });

    res.json(withPhotoUrl(etudiant));
  } catch (error) {
    await removeImage(newPhotoId);
    if (sendDuplicateError(error, res, ETUDIANT_DUPLICATES)) return;
    res.status(400).json({ message: error.message });
  }
};

export const deleteEtudiant = async (req, res) => {
  try {
    const { id } = req.params;
    const etudiant = await prisma.etudiant.findFirst({ where: { id, ownerId: req.user.id } });
    if (!etudiant) return res.status(404).json({ message: 'Étudiant non trouvé' });

    await prisma.presence.deleteMany({ where: { etudiantId: id } });
    await prisma.retard.deleteMany({ where: { etudiantId: id } });
    await prisma.absence.deleteMany({ where: { etudiantId: id } });
    await prisma.etudiant.delete({ where: { id } });
    await removeImage(etudiant.photo);

    res.json({ message: 'Étudiant supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
