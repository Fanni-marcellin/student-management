# Guide : faire arriver l'e-mail « Mot de passe oublié » (Brevo)

## Pourquoi l'e-mail n'arrivait pas
- Les variables `EMAIL_FROM` / `EMAIL_FROM_NAME` n'étaient pas lues (le code attend `MAIL_FROM` / `MAIL_FROM_NAME` ; les deux noms sont désormais acceptés).
- L'adresse d'expéditeur n'était pas **validée dans Brevo**.
- Brevo bloque les IP inconnues (erreur 401 « unrecognised IP »), ce qui arrive sur Railway.
- `onboarding@resend.dev` (Resend) n'envoie qu'à l'e-mail du compte Resend.
- Après un échec, l'anti-spam (1 mail/min) bloquait le nouvel essai : corrigé, le jeton est effacé en cas d'échec.

## Étape 1 : créer le compte Brevo
1. Rendez-vous sur https://app.brevo.com et créez un compte gratuit (300 e-mails/jour).

## Étape 2 : valider l'expéditeur (MAIL_FROM)
1. Brevo > **Senders, domains & dedicated IPs** > **Senders** > **Add a sender**.
2. Nom : `Contrôle présence` ; e-mail : votre adresse (ex. votre adresse Gmail).
3. Brevo envoie un **code de validation** à cette adresse : saisissez-le. Le statut doit passer à « Validé ».
4. `MAIL_FROM` devra être **exactement** cette adresse.

## Étape 3 : clé API v3
1. Brevo > menu du compte > **SMTP & API** > onglet **API Keys** > **Generate a new API key**.
2. Copiez la clé (commence par `xkeysib-`) : elle ne s'affiche qu'une fois. Ne la partagez jamais.

## Étape 4 : désactiver la restriction IP
1. Ouvrez https://app.brevo.com/security/authorised_ips
2. **Désactivez** la restriction (Railway n'a pas d'IP fixe). Sans cela : erreur 401.

## Étape 5 : valeurs du `.env` (backend)
```
BREVO_API_KEY=xkeysib-...votre clé...
MAIL_FROM=votre.adresse.validee@gmail.com
MAIL_FROM_NAME="Contrôle présence"
CLIENT_URL=http://localhost:5173
RESEND_API_KEY=
```
`RESEND_API_KEY` reste **vide**. `CLIENT_URL` sert au lien du mail (en production : l'URL Vercel).

## Étape 6 : tester
```
cd backend
npm run test:mail -- votre.adresse@gmail.com
```
Le script affiche le fournisseur utilisé et le résultat, avec un conseil en cas d'erreur.

## Étape 7 : vérifier la réception
- Brevo > **Transactional** > **Logs** : le message doit apparaître (Delivered / Sent).
- Regardez aussi les **courriers indésirables** (un expéditeur Gmail via Brevo peut y atterrir).

## Étape 8 : Railway
Ajoutez **les mêmes variables** dans Railway > service backend > Variables : `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_FROM_NAME`, `CLIENT_URL` (URL du frontend), et laissez `RESEND_API_KEY` vide/absente. Redéployez, puis lisez les logs au démarrage : `[mail] Fournisseur actif : brevo`.

## Dépannage

| Symptôme / message | Cause | Solution |
|---|---|---|
| `brevo 401 ... unrecognised IP` | Restriction IP Brevo | Désactiver sur app.brevo.com/security/authorised_ips |
| `brevo 401` sans mention d'IP | Clé API invalide | Régénérer une clé v3 |
| `brevo 400/403 ... sender` | Expéditeur non validé | Valider `MAIL_FROM` dans Brevo > Senders |
| Log « onboarding@resend.dev avec Brevo » | `MAIL_FROM` laissé à une valeur Resend | Mettre l'adresse validée |
| Log « expéditeur par défaut @example.com » | `MAIL_FROM` absent (ou mal nommé) | Définir `MAIL_FROM` (ou `EMAIL_FROM`) |
| `resend 403` | Resend sans domaine vérifié | Vérifier un domaine, ou utiliser Brevo |
| « Fournisseur actif : console » | Aucune clé lue | Vérifier le `.env` / les variables Railway |
| Brevo OK mais rien reçu | Spam / adresse inexistante | Voir Brevo > Transactional > Logs et le spam |
| Réponse 502 en local | Échec d'envoi | Le champ `debug` de la réponse donne la cause (hors production) |

## Isolation des données par compte
Chaque compte ne voit désormais que **ses propres** étudiants, enseignants, présences, retards, absences, cahiers de texte et heures d'entrée (champ `ownerId`). Les unicités (n° d'inscription, CIN, e-mail, n° enseignant) sont **par compte**. Les doublons renvoient une erreur 409 `{message, field}`.

Mise à jour de la base : `npm run db:push -- --accept-data-loss` (ou simplement `npm run start:prod`, qui l'inclut) pour créer les nouveaux index.

**Les données de test existantes n'appartiennent plus à personne** : elles sont invisibles tant qu'elles ne sont pas rattachées. Pour les rattacher à votre compte :
```
cd backend
npm run db:claim -- fannimarcellin@gmail.com
```
Le script affiche le nombre de documents concernés et demande confirmation (`--yes` pour l'ignorer). Rien n'est automatique. Le compte doit déjà exister.

## Sécurité : à faire maintenant
Le contenu du `.env` a été collé dans une conversation. Considérez ses secrets comme compromis :
1. **Changez le mot de passe de l'utilisateur MongoDB Atlas** (Database Access) et mettez à jour `DATABASE_URL`.
2. **Régénérez `JWT_SECRET`** : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` (les sessions actuelles seront déconnectées).
3. Régénérez aussi la clé API Brevo/Resend si elle figurait dans ce `.env`.
4. Mettez à jour ces valeurs sur Railway.
