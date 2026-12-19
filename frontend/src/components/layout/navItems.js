// Menu partagé par la barre latérale et le fil d'Ariane.
import {
  AcademicCapIcon,
  BookOpenIcon,
  ClipboardDocumentCheckIcon,
  ClockIcon,
  Cog6ToothIcon,
  ExclamationCircleIcon,
  UserCircleIcon,
  UsersIcon,
} from '@heroicons/react/24/outline';
import DashboardIcon from '../common/DashboardIcon';

export const NAV_ITEMS = [
  { path: '/dashboard', icon: DashboardIcon, label: 'Dashboard' },
  { path: '/etudiants', icon: UsersIcon, label: 'Étudiants' },
  { path: '/enseignants', icon: AcademicCapIcon, label: 'Enseignants' },
  { path: '/presences', icon: ClipboardDocumentCheckIcon, label: 'Présences' },
  { path: '/absences', icon: ExclamationCircleIcon, label: 'Absences' },
  { path: '/retards', icon: ClockIcon, label: 'Retards' },
  { path: '/cahier-texte', icon: BookOpenIcon, label: 'Cahier de texte' },
  { path: '/profil', icon: UserCircleIcon, label: 'Mon Profil' },
  { path: '/parametres', icon: Cog6ToothIcon, label: 'Paramètres' },
];

export const PAGE_TITLES = {
  ...Object.fromEntries(NAV_ITEMS.map((i) => [i.path, i.label === 'Dashboard' ? 'Tableau de bord' : i.label])),
  '/aide': 'Aide',
};
