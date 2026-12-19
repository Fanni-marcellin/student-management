// src/config/images.js
// ───────────────────────────────────────────────────────────────────────────────
//  TOUTES les images du site vivent dans  frontend/public/img/…  (servies telles quelles : /img/…).
//  Pour remplacer une image : déposez votre fichier dans public/img/… SOUS LE MÊME NOM
//  (ou changez le chemin ci-dessous). Aucun autre code à modifier.
// ───────────────────────────────────────────────────────────────────────────────
export const img = {
  // Logos
  logoEni: '/img/logo-eni.png', //            logo rouge « ENI » (barre de navigation de l'accueil, pied de page)
  eni: '/img/eni.png', //                     logo rond (favicon, PDF)

  // Accueil : 1re section (1 grande image + 3 petites)
  heroGrand: '/img/landing/hero-grand.jpg',
  heroPetit1: '/img/landing/etudiant-1.jpg',
  heroPetit2: '/img/landing/hero-petit-2.jpg',
  heroPetit3: '/img/landing/hero-petit-3.jpg',
  // Accueil : pastilles rondes « Plus de 300 étudiants »
  avatars: ['/img/landing/avatar-1.jpg', '/img/landing/avatar-2.jpg', '/img/landing/avatar-3.jpg', '/img/landing/hero-petit-2.jpg'],
  // Accueil : section « Pour qui ? »
  pourQuiAdmin: '/img/landing/pour-qui-admin.jpg',
  pourQuiEnseignant: '/img/landing/pour-qui-enseignant.jpg',
  pourQuiEtudiant: '/img/landing/pour-qui-etudiant.jpg',

  // Captures de l'application : diaporama des pages Connexion / Inscription ET aperçu sur l'accueil.
  // Remplacez ces PNG par vos propres captures d'écran (même nom, format ~16:10 conseillé).
  slides: [
    { src: '/img/app/slide-dashboard.png', alt: 'Tableau de bord' },
    { src: '/img/app/slide-etudiants.png', alt: 'Liste des étudiants' },
    { src: '/img/app/slide-presences.png', alt: 'Suivi des présences' },
    { src: '/img/app/slide-cahier.png', alt: 'Cahier de texte' },
  ],
};
