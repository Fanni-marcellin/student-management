// src/components/layout/Sidebar.jsx
import { NavLink, useNavigate } from 'react-router-dom';
import { ArrowRightOnRectangleIcon, ChevronLeftIcon, HandRaisedIcon, XMarkIcon } from '@heroicons/react/24/outline';
import BrandMark from '../common/BrandMark';
import BrandTypewriter from '../common/BrandTypewriter';
import { ThemeColorPopover } from '../common/ThemeControls';
import { useAuth } from '../../context/AuthContext';
import { NAV_ITEMS } from './navItems';

// Élément de menu : texte en gras, fond blanc FIXE quand il est actif (pas de zoom, coins quasi droits)
const itemClass = (active, collapsed) =>
  `relative flex items-center border-l-4 py-2.5 text-[15px] font-bold transition-colors duration-150 ${
    collapsed ? 'justify-center px-0' : 'gap-3 px-3'
  } ${
    active
      ? 'border-theme-600 bg-white text-gray-950 dark:bg-slate-800 dark:text-white'
      : 'border-transparent text-gray-700 hover:bg-white/60 dark:text-gray-300 dark:hover:bg-slate-800/70'
  }`;

const Sidebar = ({ collapsed, onToggle, mobileOpen, onCloseMobile }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const compact = collapsed && !mobileOpen;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderLink = ({ path, icon: Icon, label }) => (
    <NavLink key={path} to={path} onClick={onCloseMobile} title={compact ? label : undefined} className={({ isActive }) => itemClass(isActive, compact)}>
      <Icon className="h-6 w-6 flex-shrink-0 text-theme-600 dark:text-theme-400" aria-hidden="true" />
      {!compact && <span className="truncate">{label}</span>}
    </NavLink>
  );

  return (
    <>
      <div
        onClick={onCloseMobile}
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm transition-opacity lg:hidden ${mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside
        aria-label="Navigation principale"
        className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-slate-200 transition-all duration-300 dark:border-r dark:border-slate-800 dark:bg-gray-950
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
          ${compact ? 'w-20' : 'w-64'}`}
      >
        {/* Bouton réduire : légèrement au-dessus de « Dashboard » */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Agrandir la barre latérale' : 'Réduire la barre latérale'}
          className="absolute -right-3.5 top-[5.2rem] z-50 hidden h-7 w-7 items-center justify-center rounded-full bg-theme-600 text-white shadow-md transition-colors hover:bg-theme-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 lg:flex"
        >
          <ChevronLeftIcon className={`h-4 w-4 stroke-[3] transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>

        {/* Marque : icône à gauche + texte animé (dégradé) à droite */}
        <div className={`flex h-[6.5rem] flex-shrink-0 items-center ${compact ? 'justify-center' : 'gap-3 px-4'}`}>
          <BrandMark className="h-12 w-12" />
          {!compact && <BrandTypewriter className="text-xl" />}
          <button type="button" onClick={onCloseMobile} aria-label="Fermer le menu" className="ml-auto rounded-lg p-1.5 text-gray-600 hover:bg-white dark:text-gray-300 dark:hover:bg-slate-800 lg:hidden">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 pb-3 pt-2">{NAV_ITEMS.map(renderLink)}</nav>

        <div className="space-y-1 border-t border-slate-300 px-2 py-3 dark:border-slate-800">
          {renderLink({ path: '/aide', icon: HandRaisedIcon, label: 'Aide' })}
          <ThemeColorPopover collapsed={compact} />
          <button
            type="button"
            onClick={handleLogout}
            title={compact ? 'Déconnecter' : undefined}
            className={`flex w-full items-center border-l-4 border-transparent py-2.5 text-[15px] font-bold text-gray-700 transition-colors hover:bg-white/60 dark:text-gray-300 dark:hover:bg-slate-800/70 ${compact ? 'justify-center' : 'gap-3 px-3'}`}
          >
            <ArrowRightOnRectangleIcon className="h-6 w-6 flex-shrink-0 text-theme-600 dark:text-theme-400" />
            {!compact && <span>Déconnecter</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
