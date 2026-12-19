// backend/src/controllers/absenceController.js
import prisma from '../lib/prisma.js';
import { findOwnedEtudiant } from '../utils/owner.js';
import { withNestedPhotoUrl } from '../utils/images.js';

// Obtenir toutes les absences
export const getAllAbsences = async (req, res) => {
  try {
    const absences = await prisma.presence.findMany({
      where: {
        ownerId: req.user.id,
        statut: 'ABSENT'
      },
      include: {
        etudiant: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    res.json(absences.map(withNestedPhotoUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les absences par niveau avec données étudiants
export const getAbsencesByNiveau = async (req, res) => {
  const { niveau } = req.params;
  try {
    const absences = await prisma.presence.findMany({
      where: {
        ownerId: req.user.id,
        niveau: niveau,
        statut: 'ABSENT'
      },
      include: {
        etudiant: {
          select: {
            numeroInscription: true,
            photo: true,
            nomComplet: true
          }
        }
      },
      orderBy: {
        etudiant: {
          nomComplet: 'asc'
        }
      }
    });
    res.json(absences.map(withNestedPhotoUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir une absence par ID
export const getAbsenceById = async (req, res) => {
  try {
    const absence = await prisma.presence.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      include: {
        etudiant: true
      }
    });
    if (!absence) {
      return res.status(404).json({ message: 'Absence non trouvée' });
    }
    res.json(withNestedPhotoUrl(absence));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Créer une absence
export const createAbsence = async (req, res) => {
  const { etudiantId, niveau, date, matiere } = req.body;

  try {
    if (!(await findOwnedEtudiant(req, etudiantId, { select: { id: true } }))) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }
    const absence = await prisma.presence.create({
      data: {
        ownerId: req.user.id,
        etudiantId,
        niveau,
        date: new Date(date),
        matiere,
        statut: 'ABSENT'
      },
      include: {
        etudiant: {
          select: {
            numeroInscription: true,
            photo: true,
            nomComplet: true
          }
        }
      }
    });
    res.status(201).json(withNestedPhotoUrl(absence));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Supprimer une absence
export const deleteAbsence = async (req, res) => {
  try {
    const { count } = await prisma.presence.deleteMany({
      where: { id: req.params.id, ownerId: req.user.id, statut: 'ABSENT' }
    });
    if (!count) return res.status(404).json({ message: 'Absence non trouvée' });
    res.json({ message: 'Absence supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les statistiques d'absence (agrégées par niveau)
export const getAbsenceStats = async (req, res) => {
  try {
    const rows = await prisma.presence.findMany({ where: { ownerId: req.user.id }, select: { niveau: true, statut: true } });
    const byNiveau = {};
    for (const { niveau, statut } of rows) {
      const stat = (byNiveau[niveau] ??= { niveau, total: 0, absents: 0 });
      stat.total += 1;
      if (statut === 'ABSENT') stat.absents += 1;
    }
    res.json(Object.values(byNiveau).map((stat) => ({
      niveau: stat.niveau,
      total: String(stat.total),
      absents: String(stat.absents)
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
