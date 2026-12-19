// backend/src/controllers/presenceController.js
import prisma from '../lib/prisma.js';
import { findOwnedEtudiant } from '../utils/owner.js';
import { withNestedPhotoUrl } from '../utils/images.js';

const NIVEAUX = ['L1', 'L2', 'L3', 'M1', 'M2'];

// Obtenir toutes les présences
export const getAllPresences = async (req, res) => {
  try {
    const presences = await prisma.presence.findMany({
      where: { ownerId: req.user.id },
      include: {
        etudiant: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    res.json(presences.map(withNestedPhotoUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Obtenir les présences par niveau avec données étudiants
export const getPresencesByNiveau = async (req, res) => {
  const { niveau } = req.params;
  try {
    const presences = await prisma.presence.findMany({
      where: {
        ownerId: req.user.id,
        niveau: niveau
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
    res.json(presences.map(withNestedPhotoUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Obtenir une présence par ID
export const getPresenceById = async (req, res) => {
  try {
    const presence = await prisma.presence.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      include: {
        etudiant: true
      }
    });
    if (!presence) {
      return res.status(404).json({ message: 'Présence non trouvée' });
    }
    res.json(withNestedPhotoUrl(presence));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Création d'une présence pour un étudiant (POST /api/presences)
export const createPresenceForStudent = async (req, res) => {
  const { etudiantId, niveau } = req.body;
  try {
    if (!(await findOwnedEtudiant(req, etudiantId, { select: { id: true } }))) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }
    const presence = await prisma.presence.create({
      data: {
        ownerId: req.user.id,
        etudiantId,
        niveau,
        statut: 'NULL',
        date: null,
        matiere: null
      }
    });
    res.status(201).json(presence);
  } catch (error) {
    console.error('Erreur lors de la création de la présence:', error);
    res.status(400).json({ message: error.message });
  }
};


// Mise à jour d'une présence (et synchronisation avec la table des retards)
export const updatePresence = async (req, res) => {
  const { id } = req.params;
  const { date, matiere, statut } = req.body;

  try {
    const currentPresence = await prisma.presence.findFirst({
      where: { id, ownerId: req.user.id },
      include: { etudiant: { select: { id: true, numeroInscription: true, photo: true, nomComplet: true } } }
    });

    if (!currentPresence) {
      return res.status(404).json({ message: 'Présence non trouvée' });
    }

    const updatedPresence = await prisma.presence.update({
      where: { id },
      data: {
        date: date ? new Date(date) : null,
        matiere,
        statut
      },
      include: { etudiant: { select: { numeroInscription: true, photo: true, nomComplet: true } } }
    });

    // Retard déjà lié à l'ancienne valeur de la présence
    const existingRetard = await prisma.retard.findFirst({
      where: {
        ownerId: req.user.id,
        etudiantId: currentPresence.etudiantId,
        date: currentPresence.date,
        matiere: currentPresence.matiere
      }
    });

    if (statut === 'RETARD') {
      if (existingRetard) {
        await prisma.retard.update({
          where: { id: existingRetard.id },
          data: { date: new Date(date), matiere } // heureArrivee et motif sont conservés
        });
      } else {
        await prisma.retard.create({
          data: {
            ownerId: req.user.id,
            niveau: updatedPresence.niveau,
            date: new Date(date),
            matiere,
            heureArrivee: new Date(),
            motif: null,
            etudiant: { connect: { id: currentPresence.etudiantId } }
          }
        });
      }
    } else if (existingRetard) {
      // Le statut n'est plus « RETARD » : on supprime le retard correspondant
      await prisma.retard.delete({ where: { id: existingRetard.id } });
    }

    res.json(withNestedPhotoUrl(updatedPresence));
  } catch (error) {
    console.error('Error updating presence:', error);
    res.status(400).json({ message: error.message });
  }
};



// Supprimer une présence
export const deletePresence = async (req, res) => {
  try {
    const { count } = await prisma.presence.deleteMany({
      where: { id: req.params.id, ownerId: req.user.id }
    });
    if (!count) return res.status(404).json({ message: 'Présence non trouvée' });
    res.json({ message: 'Présence supprimée avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de la présence:', error);
    res.status(500).json({ message: error.message });
  }
};



// Obtenir les statistiques de présence (agrégées par niveau)
export const getPresenceStats = async (req, res) => {
  try {
    const rows = await prisma.presence.findMany({ where: { ownerId: req.user.id }, select: { niveau: true, statut: true } });
    const byNiveau = {};
    for (const { niveau, statut } of rows) {
      const stat = (byNiveau[niveau] ??= { niveau, total: 0, presents: 0, absents: 0, retards: 0, nonRenseignes: 0 });
      stat.total += 1;
      if (statut === 'PRESENT') stat.presents += 1;
      else if (statut === 'ABSENT') stat.absents += 1;
      else if (statut === 'RETARD') stat.retards += 1;
      else stat.nonRenseignes += 1;
    }
    // Valeurs en chaînes de caractères, comme auparavant
    res.json(Object.values(byNiveau).map((stat) => ({
      niveau: stat.niveau,
      total: String(stat.total),
      presents: String(stat.presents),
      absents: String(stat.absents),
      retards: String(stat.retards),
      nonRenseignes: String(stat.nonRenseignes)
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Mise à jour de l'heure d'entrée (propre à chaque compte)
export const updateHeureEntree = async (req, res) => {
  const { niveau, heure } = req.body;
  const ownerId = req.user.id;

  try {
    if (!NIVEAUX.includes(niveau)) return res.status(400).json({ message: 'Niveau invalide' });
    if (typeof heure !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(heure)) {
      return res.status(400).json({ message: "Heure invalide (format HH:mm)" });
    }
    const existing = await prisma.heureEntree.findFirst({ where: { ownerId, niveau } });
    const updatedHeure = existing
      ? await prisma.heureEntree.update({ where: { id: existing.id }, data: { heure } })
      : await prisma.heureEntree.create({ data: { ownerId, niveau, heure } });

    res.json(updatedHeure);
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'heure d\'entrée:', error);
    res.status(500).json({ message: error.message });
  }
};


// Récupération des heures d'entrée du compte (valeurs par défaut '08:00' créées au besoin)
export const getHeureEntree = async (req, res) => {
  const ownerId = req.user.id;
  try {
    let heuresEntree = await prisma.heureEntree.findMany({ where: { ownerId } });

    const manquants = NIVEAUX.filter((n) => !heuresEntree.some((h) => h.niveau === n));
    if (manquants.length > 0) {
      await Promise.all(
        manquants.map((niveau) =>
          prisma.heureEntree
            .create({ data: { ownerId, niveau, heure: '08:00' } })
            .catch((e) => { if (e.code !== 'P2002') throw e; }) // requête concurrente : déjà créé
        )
      );
      heuresEntree = await prisma.heureEntree.findMany({ where: { ownerId } });
    }

    res.json(heuresEntree);
  } catch (error) {
    console.error('Erreur lors de la récupération des heures d\'entrée:', error);
    res.status(500).json({ message: error.message });
  }
};
