// src/components/layout/Navbar.jsx
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
  ArrowRightOnRectangleIcon,
  BellIcon,
  Bars3Icon,
  CameraIcon,
  ClockIcon,
  UserMinusIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  HandRaisedIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import Avatar from '../common/Avatar';
import { ThemeModeMenu, ThemeModeSegmented } from '../common/ThemeControls';
import { useAuth } from '../../context/AuthContext';
import { authService, getPresenceStats } from '../../services/api';
import { compressImage } from '../../utils/image';
import { PAGE_TITLES } from './navItems';

const itemCls =
  'animate-menu-item transition-transform hover:translate-x-0.5 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 data-[focus]:bg-theme-50 dark:text-gray-200 dark:data-[focus]:bg-slate-800';

const NOTIFS = [
  { key: 'absents', to: '/absences', title: 'Absences', Icon: UserMinusIcon, chip: 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300', badge: 'bg-red-500 text-white', text: (n) => `${n} absence${n > 1 ? 's' : ''} enregistrée${n > 1 ? 's' : ''}`, empty: 'Aucune absence enregistrée' },
  { key: 'retards', to: '/retards', title: 'Retards', Icon: ClockIcon, chip: 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300', badge: 'bg-amber-500 text-white', text: (n) => `${n} retard${n > 1 ? 's' : ''} enregistré${n > 1 ? 's' : ''}`, empty: 'Aucun retard enregistré' },
];

const Notifications = () => {
  const [stats, setStats] = useState({ absents: 0, retards: 0 });

  const load = () =>
    getPresenceStats()
      .then(({ data }) =>
        setStats(
          data.reduce(
            (acc, s) => ({ absents: acc.absents + Number(s.absents || 0), retards: acc.retards + Number(s.retards || 0) }),
            { absents: 0, retards: 0 }
          )
        )
      )
      .catch(() => {});

  // Chargement initial + mise à jour immédiate dès qu'une présence/absence/retard change + rafraîchissement régulier
  useEffect(() => {
    load();
    window.addEventListener('stats:changed', load);
    const timer = setInterval(load, 30000);
    return () => {
      window.removeEventListener('stats:changed', load);
      clearInterval(timer);
    };
  }, []);

  const total = stats.absents + stats.retards;
  return (
    <Menu as="div" className="relative">
      <MenuButton
        onClick={load}
        aria-label={`Notifications${total ? ` (${total})` : ''}`}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 dark:text-gray-300 dark:hover:bg-slate-800"
      >
        <BellIcon className="h-5 w-5" />
        {total > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
            {total > 99 ? '99+' : total}
          </span>
        )}
      </MenuButton>
      <MenuItems
        transition
        className="absolute right-0 z-50 mt-3 w-[22rem] origin-top-right overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 transition duration-200 ease-out focus:outline-none data-[closed]:-translate-y-2 data-[closed]:scale-95 data-[closed]:opacity-0 dark:bg-slate-900 dark:ring-white/10 max-sm:-right-12 max-sm:w-[20rem]"
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-theme-600 to-theme-500 px-4 py-3.5 text-white">
          <div>
            <p className="text-base font-bold">Notifications</p>
            <p className="text-xs text-white/80">{total ? `${total} élément${total > 1 ? 's' : ''} à consulter` : 'Tout est à jour'}</p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-sm font-extrabold">{total > 99 ? '99+' : total}</span>
        </div>
        <div className="space-y-1 p-2">
          {NOTIFS.map((n, i) => {
            const count = stats[n.key];
            return (
              <MenuItem key={n.key}>
                <Link
                  to={n.to}
                  style={{ animationDelay: `${80 + i * 70}ms` }}
                  className="animate-menu-item group flex items-center gap-3 rounded-xl px-3 py-3 transition data-[focus]:bg-theme-50 dark:data-[focus]:bg-slate-800"
                >
                  <span className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${n.chip} transition group-hover:scale-110`}>
                    <n.Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-gray-900">{n.title}</span>
                    <span className="block truncate text-xs text-gray-500">{count > 0 ? n.text(count) : n.empty}</span>
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${count > 0 ? n.badge : 'bg-gray-100 text-gray-400 dark:bg-slate-800'}`}>{count}</span>
                </Link>
              </MenuItem>
            );
          })}
        </div>
        <div className="border-t border-gray-100 px-4 py-2.5 text-center dark:border-slate-800">
          <Link to="/presences" className="text-sm font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">
            Voir toutes les présences →
          </Link>
        </div>
      </MenuItems>
    </Menu>
  );
};

const Navbar = ({ onOpenMenu }) => {
  const { user, logout, updateUser } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const fullName = [user?.prenom, user?.nom].filter(Boolean).join(' ') || 'Utilisateur';
  const title = PAGE_TITLES[pathname] || 'Page';

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const data = await authService.uploadAvatar(await compressImage(file, { maxSize: 512 }));
      updateUser(data.user);
      toast.success('Photo de profil mise à jour');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <header className="relative z-30 flex h-16 flex-shrink-0 items-center justify-between gap-3 border-b border-gray-200 bg-white/90 px-3 backdrop-blur dark:bg-slate-950/90 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onOpenMenu} aria-label="Ouvrir le menu" className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-slate-800 lg:hidden">
          <Bars3Icon className="h-6 w-6" />
        </button>
        <nav aria-label="Fil d'Ariane" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-semibold text-gray-900 sm:inline">Utilisateur</span>
          <span className="hidden text-gray-400 sm:inline">/</span>
          <span className="truncate font-medium text-theme-600 dark:text-theme-400">{title}</span>
        </nav>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <Notifications />
        <ThemeModeMenu />

        <Menu as="div" className="relative">
          <MenuButton className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 dark:hover:bg-slate-800">
            <Avatar src={user?.photo} name={fullName} className="h-9 w-9" />
            <span className="hidden text-left leading-tight md:block">
              <span className="block max-w-[10rem] truncate text-sm font-semibold text-gray-900">{fullName}</span>
              <span className="block max-w-[10rem] truncate text-xs text-gray-500">{user?.email}</span>
            </span>
            <ChevronDownIcon className="hidden h-4 w-4 text-gray-500 md:block" />
          </MenuButton>
          <MenuItems
            transition
            className="absolute right-0 z-50 mt-2 w-72 origin-top-right rounded-xl bg-white p-2 shadow-xl ring-1 ring-black/5 transition duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus:outline-none data-[closed]:-translate-y-3 data-[closed]:scale-75 data-[closed]:opacity-0 dark:bg-slate-900 dark:ring-white/10"
          >
            <div className="-mx-2 -mt-2 mb-1 flex items-center gap-3 rounded-t-xl bg-gradient-to-r from-theme-50 to-white px-5 py-4 dark:from-slate-800 dark:to-slate-900">
              <Avatar src={user?.photo} name={fullName} className="h-12 w-12 ring-2 ring-theme-500/40" textClassName="text-base" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-gray-900">{fullName}</p>
                <p className="truncate text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
            <div className="my-1 border-t border-gray-100" />
            <MenuItem>
              <Link to="/profil" className={itemCls}>
                <UserCircleIcon className="h-5 w-5 text-theme-600 dark:text-theme-400" /> Mon profil
              </Link>
            </MenuItem>
            <MenuItem>
              <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()} className={itemCls}>
                <CameraIcon className="h-5 w-5 text-theme-600 dark:text-theme-400" />
                {uploading ? 'Envoi en cours…' : 'Changer la photo'}
              </button>
            </MenuItem>
            <MenuItem>
              <Link to="/parametres" className={itemCls}>
                <Cog6ToothIcon className="h-5 w-5 text-theme-600 dark:text-theme-400" /> Paramètres
              </Link>
            </MenuItem>
            <MenuItem>
              <Link to="/aide" className={itemCls}>
                <HandRaisedIcon className="h-5 w-5 text-theme-600 dark:text-theme-400" /> Aide
              </Link>
            </MenuItem>
            <div className="px-3 pb-2 pt-2">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">Mode d'affichage</p>
              <ThemeModeSegmented />
            </div>
            <div className="my-1 border-t border-gray-100" />
            <MenuItem>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
                className={`${itemCls} !text-red-600 dark:!text-red-400`}
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" /> Déconnexion
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={handlePhoto} />
      </div>
    </header>
  );
};

export default Navbar;
