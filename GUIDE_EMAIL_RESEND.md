# Faire fonctionner « Mot de passe oublié » (Resend)

Le code est déjà prêt : il suffit de renseigner les variables du fichier `backend/.env` (en local) puis les mêmes variables sur Railway.

## 1. Compte et clé Resend
1. Créez un compte sur https://resend.com (gratuit : 100 e-mails/jour).
2. Menu **API Keys → Create API Key** (permission « Sending access ») → copiez la clé `re_xxxxxxxx` (affichée une seule fois).

## 2. Choisir l'adresse d'expéditeur (MAIL_FROM)
| Situation | MAIL_FROM | Qui peut recevoir l'e-mail ? |
|---|---|---|
| Vous n'avez PAS de nom de domaine (test) | `onboarding@resend.dev` | **Seulement l'e-mail de votre compte Resend** |
| Vous avez un domaine (ex. `monecole.mg`) | `no-reply@monecole.mg` | Tout le monde, après vérification du domaine |

Vérifier un domaine : Resend → **Domains → Add Domain**, puis ajoutez chez votre registrar les enregistrements DNS (SPF, DKIM) affichés, puis « Verify ».

> Si vous n'avez pas de domaine et voulez que n'importe quel utilisateur reçoive le lien, **Brevo** est plus simple : validez simplement une adresse expéditeur (votre Gmail) dans *Senders*, créez une clé API v3 et renseignez `BREVO_API_KEY` + `MAIL_FROM=<cette adresse>`. Le code gère Brevo en priorité s'il est renseigné.

## 3. Ce que vous devez écrire dans `backend/.env`
```env
DATABASE_URL="mongodb+srv://UTILISATEUR:MOT_DE_PASSE@cluster.xxxxx.mongodb.net/student_management?retryWrites=true&w=majority"
PORT=3227
JWT_SECRET=<valeur aléatoire, voir ci-dessous>
CLIENT_URL="http://localhost:5173"          # en production : https://votre-app.vercel.app

MAIL_FROM_NAME="Contrôle présence"
MAIL_FROM="onboarding@resend.dev"           # ou no-reply@votre-domaine
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
BREVO_API_KEY=                               # laisser VIDE (sinon Brevo passe avant Resend)
# SMTP_* : laisser vides (Railway bloque le SMTP)
```
- Supprimez la ligne `MONGODB_URI` commentée (inutile).
- `JWT_SECRET` : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
- `CLIENT_URL` sert à construire le lien reçu par e-mail : en production il **doit** être l'adresse Vercel, sinon le lien pointera vers localhost.

## 4. Tester
1. Redémarrez le backend (`npm run dev`), ouvrez `/forgot-password`, saisissez l'e-mail du compte Resend.
2. Le lien arrive par e-mail (vérifiez les spams). Sans clé, le lien s'affiche dans la console du serveur.
3. Les logs de Resend (menu **Logs**) indiquent toute erreur (domaine non vérifié, destinataire non autorisé…).

## 5. IMPORTANT — sécurité
Vous avez collé dans la conversation votre vrai `DATABASE_URL` (mot de passe MongoDB) et votre `JWT_SECRET`. Considérez-les comme **compromis** :
1. Atlas → **Database Access** → modifiez le mot de passe de l'utilisateur (ou créez-en un nouveau et supprimez l'ancien). Utilisez des caractères simples (lettres/chiffres) ou encodez-les dans l'URL.
2. Générez un NOUVEAU `JWT_SECRET` (commande ci-dessus). Les sessions existantes seront déconnectées : c'est normal.
3. Ne mettez jamais `.env` sur GitHub (déjà ignoré par `.gitignore`).
