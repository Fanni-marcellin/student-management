import {
  BarChart3,
  BookOpenCheck,
  ClipboardCheck,
  Clock,
  FileDown,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  UserX,
  Users,
} from 'lucide-react';

export const NAV_LINKS = [
  { href: '#fonctionnalites', label: 'Fonctionnalités' },
  { href: '#apercu', label: 'Aperçu' },
  { href: '#fonctionnement', label: 'Fonctionnement' },
  { href: '#pour-qui', label: 'Pour qui ?' },
  { href: '#faq', label: 'FAQ' },
];

export const STATS = [
  { value: 5, suffix: '', label: 'niveaux gérés', hint: 'de la L1 au M2' },
  { value: 3, suffix: '', label: 'statuts de présence', hint: 'présent, absent, en retard' },
  { value: 6, suffix: '', label: 'modules intégrés', hint: 'tout au même endroit' },
  { value: 100, suffix: ' %', label: 'numérique', hint: 'fini les registres papier' },
];

export const FEATURES = [
  { icon: Users, title: 'Gestion des étudiants', text: "Inscrivez et réinscrivez vos étudiants par niveau, avec photo, CIN, contacts et numéro d'inscription.", tone: 'from-blue-500 to-cyan-500' },
  { icon: GraduationCap, title: 'Gestion des enseignants', text: "Centralisez les informations de tout le corps enseignant de l'École Nationale d'Informatique.", tone: 'from-emerald-500 to-teal-500' },
  { icon: ClipboardCheck, title: 'Appel rapide', text: 'Marquez présent, absent ou en retard en quelques clics, par niveau, matière et date.', tone: 'from-amber-500 to-orange-500' },
  { icon: UserX, title: 'Suivi des absences', text: "Retrouvez instantanément les étudiants absents, classés par niveau de classe.", tone: 'from-rose-500 to-red-500' },
  { icon: Clock, title: 'Retards maîtrisés', text: "Définissez l'heure d'entrée de chaque niveau et suivez les arrivées tardives et leurs motifs.", tone: 'from-violet-500 to-purple-500' },
  { icon: BookOpenCheck, title: 'Cahier de texte numérique', text: "Chaque séance est consignée par l'enseignant : contenu, horaires, signature.", tone: 'from-pink-500 to-fuchsia-500' },
  { icon: LayoutDashboard, title: 'Tableau de bord', text: "Graphiques clairs par niveau : effectifs, présences, absences et retards d'un coup d'œil.", tone: 'from-indigo-500 to-blue-500' },
  { icon: FileDown, title: 'Exports PDF', text: 'Imprimez ou partagez vos listes de présences en un clic, prêtes pour l’administration.', tone: 'from-sky-500 to-indigo-500' },
];

export const STEPS = [
  { icon: ShieldCheck, title: 'Créez votre compte', text: "Inscrivez-vous en quelques secondes et accédez à votre espace sécurisé." },
  { icon: Users, title: 'Enregistrez étudiants et enseignants', text: 'Ajoutez-les avec leur photo, par niveau, de la L1 au M2.' },
  { icon: ClipboardCheck, title: 'Faites l’appel', text: 'Marquez les présences, absences et retards à chaque séance.' },
  { icon: BarChart3, title: 'Analysez et exportez', text: 'Suivez les tendances sur le tableau de bord et exportez vos listes.' },
];

export const AUDIENCES = [
  { image: 'pourQuiAdmin', title: "Pour l'administration", text: "Une vision globale et fiable de l'assiduité de chaque niveau, sans registres papier à compiler.", points: ['Tableau de bord en temps réel', 'Exports PDF', 'Données centralisées et sécurisées'] },
  { image: 'pourQuiEnseignant', title: 'Pour les enseignants', text: "Un appel rapide en début de cours et un cahier de texte numérique pour chaque séance.", points: ['Appel en quelques clics', 'Cahier de texte signé', 'Historique consultable'] },
  { image: 'pourQuiEtudiant', title: 'Pour les étudiants', text: "Un suivi transparent et équitable de la présence, avec des données exactes et à jour.", points: ['Fiche étudiant complète', 'Suivi des retards et absences', 'Moins d’erreurs de saisie'] },
];

export const FAQ = [
  { q: "Contrôle présence est-il réservé à l'ENI ?", a: "L'application a été conçue pour l'École Nationale d'Informatique (Fianarantsoa) et ses cinq niveaux : L1, L2, L3, M1 et M2." },
  { q: 'Mes données sont-elles protégées ?', a: "Oui. L'accès exige une connexion, les mots de passe sont chiffrés et la réinitialisation passe par un lien à usage unique valable 30 minutes." },
  { q: "Puis-je l'utiliser sur téléphone ?", a: "Oui, l'interface s'adapte aux téléphones, tablettes et ordinateurs, en mode clair ou sombre." },
  { q: "J'ai oublié mon mot de passe : que faire ?", a: "Cliquez sur « Mot de passe oublié ? » sur la page de connexion : un e-mail contenant un lien de réinitialisation vous sera envoyé." },
  { q: 'Puis-je exporter mes listes ?', a: "Oui, la page Présences exporte vos listes en PDF, avec le logo de l’école." },
];

export const BENEFITS = [
  { title: 'Fini les registres papier', text: "Chaque appel est enregistré numériquement : plus de feuilles perdues, plus de ressaisie en fin de mois." },
  { title: 'Des chiffres toujours à jour', text: "Effectifs, présences, absences et retards se mettent à jour dès qu'un appel est validé." },
  { title: 'Retards calculés automatiquement', text: "Définissez l'heure d'entrée de chaque niveau : l'application détermine qui est en retard." },
  { title: 'Exports prêts pour l’administration', text: 'Générez vos listes de présences en PDF, avec le logo de l’école.' },
  { title: 'Accessible partout', text: "Ordinateur, tablette ou téléphone : l'interface s'adapte à tous les écrans." },
  { title: 'Données sécurisées', text: 'Connexion obligatoire, mots de passe chiffrés, réinitialisation par lien à usage unique.' },
];

export const MARQUEE = ['Étudiants', 'Enseignants', 'Présences', 'Absences', 'Retards', 'Cahier de texte', 'Tableau de bord', 'Export PDF', 'L1 · L2 · L3 · M1 · M2'];

export const PREVIEW_TEXTS = [
  'Les effectifs de chaque niveau, les présences, les absences et les retards sur un seul écran, avec des graphiques lisibles.',
  'Ajoutez un étudiant avec sa photo, son CIN et ses contacts, puis retrouvez-le instantanément grâce à la recherche et aux filtres.',
  'Choisissez le niveau, la matière et la date, puis marquez chaque étudiant présent, absent ou en retard en un clic.',
  'Chaque séance est consignée par l’enseignant : contenu du cours, horaires et signature, avec un historique complet.',
];
