// Icône « Dashboard » pleine (un grand bloc à gauche, deux blocs empilés à droite).
const DashboardIcon = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <rect x="3" y="3" width="8" height="18" rx="2" />
    <rect x="13" y="3" width="8" height="8" rx="2" />
    <rect x="13" y="13" width="8" height="8" rx="2" />
  </svg>
);

export default DashboardIcon;
