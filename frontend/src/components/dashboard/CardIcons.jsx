// src/components/dashboard/CardIcons.jsx — icônes plates « duotone » des cartes du dashboard (sans pastille).
// Chaque icône reçoit `primary` (couleur dominante) et `accent` (couleur secondaire).
const Svg = ({ children, className = 'h-14 w-14' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
    {children}
  </svg>
);

/** Étudiant : élève à la toque, livre ouvert devant lui. */
export const StudentIcon = ({ primary, accent, className }) => (
  <Svg className={className}>
    <path d="M10 46c0-8 9-13 22-13s22 5 22 13v4H10z" fill={primary} opacity=".35" />
    <circle cx="32" cy="22" r="10" fill={accent} />
    <path d="M32 4 52 12 32 20 12 12z" fill={primary} />
    <path d="M20 16v7c0 3 5 5 12 5s12-2 12-5v-7l-12 5z" fill={primary} opacity=".8" />
    <path d="M52 12v12" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M8 38c8-3 17-2 24 3 7-5 16-6 24-3v19c-8-3-17-2-24 3-7-5-16-6-24-3z" fill={primary} />
    <path d="M32 41v19" stroke="#fff" strokeWidth="2" opacity=".85" />
    <path d="M13 44c5-1 10 0 14 2M13 50c5-1 10 0 14 2M37 46c4-2 9-3 14-2M37 52c4-2 9-3 14-2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".7" />
  </Svg>
);

/** Enseignant : tableau et enseignant à son pupitre. */
export const TeacherIcon = ({ primary, accent, className }) => (
  <Svg className={className}>
    <rect x="4" y="8" width="42" height="30" rx="4" fill={primary} />
    <rect x="8" y="12" width="34" height="22" rx="2" fill="#fff" opacity=".9" />
    <path d="M13 19h16M13 25h22M13 30h10" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M18 38v8M32 38v8" stroke={primary} strokeWidth="3" strokeLinecap="round" />
    <circle cx="48" cy="30" r="7" fill={accent} />
    <path d="M36 58c0-9 5-15 12-15s12 6 12 15z" fill={accent} opacity=".85" />
    <path d="M40 41l-6-4" stroke={accent} strokeWidth="3" strokeLinecap="round" />
  </Svg>
);

/** Présences : presse-papiers avec coche. */
export const PresenceIcon = ({ primary, accent, className }) => (
  <Svg className={className}>
    <rect x="10" y="9" width="44" height="50" rx="6" fill={primary} />
    <rect x="22" y="3" width="20" height="12" rx="4" fill={accent} />
    <rect x="16" y="20" width="32" height="33" rx="3" fill="#fff" opacity=".9" />
    <path d="M23 37l7 7 12-14" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Absences : calendrier barré d'une croix. */
export const AbsenceIcon = ({ primary, accent, className }) => (
  <Svg className={className}>
    <rect x="6" y="10" width="52" height="48" rx="6" fill={primary} />
    <path d="M6 16a6 6 0 0 1 6-6h40a6 6 0 0 1 6 6v10H6z" fill={accent} />
    <rect x="18" y="3" width="5" height="14" rx="2.5" fill={accent} />
    <rect x="41" y="3" width="5" height="14" rx="2.5" fill={accent} />
    <rect x="11" y="30" width="42" height="22" rx="3" fill="#fff" opacity=".9" />
    <path d="M25 35l14 12M39 35L25 47" stroke={accent} strokeWidth="5" strokeLinecap="round" />
  </Svg>
);

/** Retards : horloge. */
export const LateIcon = ({ primary, accent, className }) => (
  <Svg className={className}>
    <circle cx="32" cy="35" r="24" fill={primary} />
    <circle cx="32" cy="35" r="18" fill="#fff" opacity=".92" />
    <path d="M32 24v12l8 5" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M26 5h12" stroke={accent} strokeWidth="5" strokeLinecap="round" />
    <path d="M10 14l6 5M54 14l-6 5" stroke={accent} strokeWidth="5" strokeLinecap="round" />
  </Svg>
);
