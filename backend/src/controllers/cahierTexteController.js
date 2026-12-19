// backend/src/controllers/cahierTexteController.js
import prisma from '../lib/prisma.js';
import { findOwnedEnseignant } from '../utils/owner.js';
import { withPhotoUrl } from '../utils/images.js';

// Ajoute l'URL de la photo de l'enseignant imbriqué
const withTeacherPhoto = (c) => (c && c.enseignant ? { ...c, enseignant: withPhotoUrl(c.enseignant) } : c);

export const getAllCahiersTexte = async (req, res) => {
  try {
    const cahiersTexte = await prisma.cahierTexte.findMany({
      where: { ownerId: req.user.id },
      include: {
        enseignant: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    res.json(cahiersTexte.map(withTeacherPhoto));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCahiersTexteByNiveau = async (req, res) => {
  const { niveau } = req.params;
  try {
    const cahiersTexte = await prisma.cahierTexte.findMany({
      where: {
        ownerId: req.user.id,
        niveau: niveau
      },
      include: {
        enseignant: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    res.json(cahiersTexte.map(withTeacherPhoto));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCahierTexteById = async (req, res) => {
  try {
    const cahierTexte = await prisma.cahierTexte.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      include: {
        enseignant: true
      }
    });
    if (!cahierTexte) {
      return res.status(404).json({ message: 'Cahier de texte non trouvé' });
    }
    res.json(withTeacherPhoto(cahierTexte));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCahierTexte = async (req, res) => {
  const { heures, matiere, contenu, signature, date, enseignantId, niveau } = req.body;
  try {
    if (!(await findOwnedEnseignant(req, enseignantId, { select: { id: true } }))) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }
    const cahierTexte = await prisma.cahierTexte.create({
      data: {
        ownerId: req.user.id,
        heures,
        matiere,
        contenu,
        signature,
        date: new Date(date),
        niveau,
        enseignant: {
          connect: { id: enseignantId }
        }
      }
    });
    res.status(201).json(cahierTexte);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateCahierTexte = async (req, res) => {
  const { id } = req.params;
  const { heures, matiere, contenu, signature, date, enseignantId, niveau } = req.body;
  try {
    const existing = await prisma.cahierTexte.findFirst({ where: { id, ownerId: req.user.id }, select: { id: true } });
    if (!existing) return res.status(404).json({ message: 'Cahier de texte non trouvé' });
    if (!(await findOwnedEnseignant(req, enseignantId, { select: { id: true } }))) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }
    const cahierTexte = await prisma.cahierTexte.update({
      where: { id },
      data: {
        heures,
        matiere,
        contenu,
        signature,
        date: new Date(date),
        niveau,
        enseignant: {
          connect: { id: enseignantId }
        }
      }
    });
    res.json(cahierTexte);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteCahierTexte = async (req, res) => {
  
  try {
    // Vérifier si le cahier de texte existe
    const { id } = req.params;
    const cahierTexte = await prisma.cahierTexte.findFirst({
      where: { id, ownerId: req.user.id }
    });

    if (!cahierTexte) {
      return res.status(404).json({ message: 'Cahier de texte non trouvé' });
    }

    // Suppression
    await prisma.cahierTexte.delete({
      where: { id }
    });

    res.json({ message: 'Cahier de texte supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    return res.status(500).json({
      message: 'Erreur lors de la suppression du cahier de texte',
      error: error.message
    });
  }
};
