// backend/src/controllers/retardController.js
import prisma from '../lib/prisma.js';
import { findOwnedEtudiant } from '../utils/owner.js';
import { withNestedPhotoUrl } from '../utils/images.js';

// Obtenir tous les retards
export const getAllRetards = async (req, res) => {
  try {
    const retards = await prisma.retard.findMany({
      where: { ownerId: req.user.id },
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
        date: 'desc'
      }
    });
    res.json(retards.map(withNestedPhotoUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtenir les retards par niveau
export const getRetardsByNiveau = async (req, res) => {
  const { niveau } = req.params;

  try {
    const retards = await prisma.retard.findMany({
      where: { ownerId: req.user.id, niveau },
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
    res.json(retards.map(withNestedPhotoUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Obtenir un retard par ID
export const getRetardById = async (req, res) => {
  try {
    const retard = await prisma.retard.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      include: {
        etudiant: true
      }
    });
    if (!retard) {
      return res.status(404).json({ message: 'Retard non trouvé' });
    }
    res.json(withNestedPhotoUrl(retard));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mise à jour d'un retard
export const updateRetard = async (req, res) => {
  const { id } = req.params;
  const { heureArrivee, motif, date, matiere } = req.body;
  
  try {
    console.log('Données reçues pour mise à jour:', { 
      id, 
      heureArrivee, 
      motif, 
      date, 
      matiere 
    });

    // Convertir heureArrivee en objet Date
    let dateArrivee;
    if (typeof heureArrivee === 'string' && heureArrivee.includes('T')) {
      // Si c'est déjà une date ISO
      dateArrivee = new Date(heureArrivee);
    } else if (typeof heureArrivee === 'string' && heureArrivee.includes(':')) {
      // Si c'est un format HH:mm
      const [hours, minutes] = heureArrivee.split(':');
      dateArrivee = new Date(date);
      dateArrivee.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    } else {
      throw new Error('Format de date incorrect');
    }

    const owned = await prisma.retard.findFirst({ where: { id, ownerId: req.user.id }, select: { id: true } });
    if (!owned) return res.status(404).json({ message: 'Retard non trouvé' });

    const retard = await prisma.retard.update({
      where: { id },
      data: {
        heureArrivee: dateArrivee,
        motif,
        date: new Date(date),
        matiere: matiere || undefined
      }
    });

    console.log('Retard mis à jour:', retard);
    res.json(retard);
  } catch (error) {
    console.error('Erreur détaillée lors de la mise à jour du retard:', error);
    res.status(400).json({ 
      message: error.message, 
      details: error.toString() 
    });
  }
};



// Mise à jour du createRetard pour inclure le calcul des minutes de retard
export const createRetard = async (req, res) => {
  const { etudiantId, niveau, date, matiere, heureArrivee, motif } = req.body;
  
  try {
    if (!(await findOwnedEtudiant(req, etudiantId, { select: { id: true } }))) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    // Récupérer l'heure d'entrée du compte pour le niveau
    const heureEntreeRecord = await prisma.heureEntree.findFirst({
      where: { ownerId: req.user.id, niveau }
    });
    
    const minutesRetard = calculateRetardMinutes(
      heureEntreeRecord?.heure ?? '08:00',
      new Date(heureArrivee).toTimeString().slice(0, 5)
    );
    
    const retard = await prisma.retard.create({
      data: {
        ownerId: req.user.id,
        etudiantId,
        niveau,
        date: new Date(date),
        matiere,
        heureArrivee: new Date(heureArrivee),
        motif,
        minutesRetard  // Stockage des minutes de retard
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
    
    res.status(201).json(withNestedPhotoUrl(retard));
  } catch (error) {
    console.error('Erreur lors de la création du retard:', error);
    res.status(400).json({ message: error.message });
  }
};




// Fonction pour calculer les minutes de retard
export const calculateRetardMinutes = (heureEntree, heureArrivee) => {
  const [entreeHours, entreeMinutes] = heureEntree.split(':').map(Number);
  const [arriveeHours, arriveeMinutes] = heureArrivee.split(':').map(Number);
  
  const entreeTotal = entreeHours * 60 + entreeMinutes;
  const arriveeTotal = arriveeHours * 60 + arriveeMinutes;
  
  return Math.max(0, arriveeTotal - entreeTotal);
};





// Supprimer un retard
export const deleteRetard = async (req, res) => {
  try {
    const { count } = await prisma.retard.deleteMany({
      where: { id: req.params.id, ownerId: req.user.id }
    });
    if (!count) return res.status(404).json({ message: 'Retard non trouvé' });
    res.json({ message: 'Retard supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du retard:', error);
    res.status(500).json({ message: error.message });
  }
};



// Obtenir les statistiques de retards (agrégées par niveau)
export const getRetardStats = async (req, res) => {
  try {
    const rows = await prisma.retard.findMany({ where: { ownerId: req.user.id }, select: { niveau: true, heureArrivee: true } });
    const byNiveau = {};
    for (const { niveau, heureArrivee } of rows) {
      const stat = (byNiveau[niveau] ??= { niveau, total: 0, seconds: 0 });
      const d = new Date(heureArrivee);
      stat.total += 1;
      stat.seconds += d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    }
    const hms = (sec) => {
      const t = Math.round(sec);
      return [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60]
        .map((n) => String(n).padStart(2, '0')).join(':');
    };
    res.json(Object.values(byNiveau).map((stat) => ({
      niveau: stat.niveau,
      total: String(stat.total),
      avgEntryTime: stat.total ? hms(stat.seconds / stat.total) : 'Non disponible'
    })));
  } catch (error) {
    console.error('Error getting retard stats:', error);
    res.status(500).json({ message: error.message });
  }
};
