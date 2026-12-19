# Contrôle présence — ENI

Application de gestion des étudiants, enseignants, présences, absences, retards et cahier de texte.

- **Frontend** : React 18 + Vite + Tailwind (déployé sur **Vercel**)
- **Backend** : Express + Prisma + **MongoDB** (déployé sur **Railway**)

## Lancer en local

```bash
# 1) Backend
cd backend
cp .env.example .env        # puis renseigner DATABASE_URL (MongoDB Atlas) et JWT_SECRET
npm install
npm run db:push             # crée les collections
npm run dev                 # http://localhost:3227

# 2) Frontend (autre terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173  (les appels /api sont relayés vers le backend par vite.config.js)
```

## Déploiement

### 1. MongoDB Atlas
Créez un cluster (gratuit M0), un utilisateur, autorisez l'accès réseau `0.0.0.0/0`, puis copiez l'URL
`mongodb+srv://USER:MOT_DE_PASSE@cluster.xxxx.mongodb.net/student_management?retryWrites=true&w=majority`.

### 2. Railway (backend)
- New Project → Deploy from GitHub → **Root Directory : `backend`**
- Variables : `DATABASE_URL`, `JWT_SECRET` (longue chaîne aléatoire), `CLIENT_URL` (URL Vercel, sans `/` final),
  `MAIL_FROM`, `MAIL_FROM_NAME`, et **`BREVO_API_KEY`** (ou `RESEND_API_KEY`) pour l'e-mail de réinitialisation.
  Railway bloque souvent le SMTP sortant : utilisez donc une API HTTP (Brevo/Resend).
- Settings → Networking → Generate Domain. Vérifiez `https://VOTRE-APP.up.railway.app/health`.

### 3. Vercel (frontend)
- Import du dépôt → **Root Directory : `frontend`** (framework Vite).
- Dans `frontend/vercel.json`, remplacez `REMPLACEZ-PAR-VOTRE-APP.up.railway.app` par le domaine Railway.
- Aucune variable n'est nécessaire : le navigateur appelle `/api/...` sur Vercel, qui relaie vers Railway
  (pas de CORS à gérer). Option : `VITE_API_URL` pour appeler Railway directement.

## Notes importantes
- **Données** : le passage de MySQL à MongoDB ne migre pas les anciennes données automatiquement.
- **Photos** : stockées dans MongoDB (le disque Railway est éphémère) et servies par `/api/images/:id`.
- **Sécurité** : le fichier `.env` d'origine a été retiré du projet. Si le ZIP a été partagé, changez le mot de passe de la base et le `JWT_SECRET`.
- Les témoignages éventuels de la page d'accueil sont à remplacer par de vrais avis ; la page actuelle n'en affiche pas.

## Où sont les images ?
Toutes dans `frontend/public/img/` (déclarées dans `frontend/src/config/images.js`). Pour remplacer une image, déposez votre fichier **sous le même nom**.
- `public/img/app/slide-*.png` : captures affichées sur les pages Connexion / Inscription et dans « Aperçu » de l'accueil (remplacez-les par vos captures d'écran réelles).
- `public/img/landing/` : photos de la page d'accueil. `public/img/logo-eni.png` : logo rouge ENI.

Guides : `GUIDE_DEPLOIEMENT.md` (GitHub, Railway, Vercel) et `GUIDE_EMAIL_RESEND.md` (mot de passe oublié).
