// Rattache les données SANS propriétaire (ownerId absent/null) à un compte existant.
// Usage : npm run db:claim -- email@compte.com [--yes]
import 'dotenv/config';
import readline from 'readline/promises';
import prisma from '../src/lib/prisma.js';

// Noms réels des collections MongoDB (@@map : heures_entree ; les autres portent le nom du modèle).
const COLLECTIONS = ['Etudiant', 'Enseignant', 'Presence', 'Retard', 'Absence', 'CahierTexte', 'heures_entree'];
const unowned = { $or: [{ ownerId: { $exists: false } }, { ownerId: null }] };

const args = process.argv.slice(2);
const yes = args.includes('--yes');
const email = args.find((a) => !a.startsWith('--'))?.trim().toLowerCase();
if (!email) {
  console.error('Usage : npm run db:claim -- email@compte.com [--yes]');
  process.exit(1);
}

try {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error(`Aucun compte avec l'adresse ${email}`);

  const counts = {};
  for (const name of COLLECTIONS) {
    const r = await prisma.$runCommandRaw({ count: name, query: unowned });
    counts[name] = r.n || 0;
  }
  console.log(`Compte cible : ${user.prenom} ${user.nom} <${user.email}> (${user.id})`);
  console.table(counts);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (!total) {
    console.log('Rien à rattacher.');
  } else {
    if (!yes) {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      const answer = (await rl.question(`Rattacher ces ${total} documents à ${email} ? (oui/non) `)).trim().toLowerCase();
      rl.close();
      if (!['o', 'oui', 'y', 'yes'].includes(answer)) {
        console.log('Annulé.');
        process.exit(0);
      }
    }
    for (const name of COLLECTIONS) {
      if (!counts[name]) continue;
      const r = await prisma.$runCommandRaw({
        update: name,
        updates: [{ q: unowned, u: { $set: { ownerId: { $oid: user.id } } }, multi: true }],
      });
      console.log(`${name} : ${r.nModified ?? r.n} document(s) rattaché(s)`);
    }
    console.log('✅ Terminé.');
  }
} catch (error) {
  console.error(`❌ ${error.message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
