// Usage : npm run test:mail -- destinataire@exemple.com
import 'dotenv/config';
import { sendMail, activeProvider, logMailConfig } from '../src/utils/mailer.js';

const to = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) {
  console.error('Usage : npm run test:mail -- destinataire@exemple.com');
  process.exit(1);
}

logMailConfig();
console.log(`Envoi d'un e-mail de test à ${to} via « ${activeProvider()} »…`);
try {
  const result = await sendMail({
    to,
    subject: 'Test e-mail — Contrôle présence',
    text: "Ceci est un e-mail de test. Si vous le lisez, la configuration d'envoi fonctionne.",
    html: '<p>Ceci est un e-mail de test.</p><p>Si vous le lisez, la configuration d\'envoi fonctionne.</p>',
  });
  if (result.skipped) {
    console.warn('⚠ Aucun fournisseur configuré : rien n\'a été envoyé (voir .env.example).');
    process.exit(2);
  }
  console.log(`✅ Accepté par ${result.provider}. Vérifiez la boîte de réception ET les courriers indésirables.`);
  if (result.provider === 'brevo') console.log('   Suivi : Brevo > Transactional > Logs.');
} catch (error) {
  console.error(`❌ Échec : ${error.message}`);
  process.exit(1);
}
