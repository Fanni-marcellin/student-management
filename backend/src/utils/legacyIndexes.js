// Supprime automatiquement les anciens index UNIQUES globaux (avant l'isolation par compte) :
//   HeureEntree.niveau, Etudiant.numeroInscription/cin/email, Enseignant.numeroEns/email
// Tant qu'ils existent, un 2e compte (ou l'heure d'entrée d'un nouveau compte) provoque une erreur 500.
// Les nouveaux index composés (ownerId + champ) sont créés par « prisma db push ».
import prisma from '../lib/prisma.js';

const LEGACY = {
  heures_entree: ['niveau'],
  Etudiant: ['numeroInscription', 'cin', 'email'],
  Enseignant: ['numeroEns', 'email'],
};

export async function dropLegacyIndexes() {
  for (const [collection, fields] of Object.entries(LEGACY)) {
    try {
      const res = await prisma.$runCommandRaw({ listIndexes: collection });
      const indexes = res?.cursor?.firstBatch || [];
      for (const idx of indexes) {
        const keys = Object.keys(idx.key || {});
        if (idx.unique && keys.length === 1 && fields.includes(keys[0])) {
          await prisma.$runCommandRaw({ dropIndexes: collection, index: idx.name });
          console.log(`🧹 Ancien index unique supprimé : ${collection}.${idx.name}`);
        }
      }
    } catch (error) {
      // collection inexistante ou droits insuffisants : sans gravité
      if (!/ns does not exist|NamespaceNotFound/i.test(error.message)) {
        console.warn(`⚠️  Index ${collection} non vérifié : ${error.message.split('\n')[0]}`);
      }
    }
  }
}
