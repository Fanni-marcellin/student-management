// src/components/common/ThemeControls.jsx
// Tous les sélecteurs de thème (barre de navigation, barre latérale, paramètres) partagent le même état.
import { Menu, MenuButton, MenuItem, MenuItems, Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { CheckIcon, ChevronUpIcon, ComputerDesktopIcon, MoonIcon, SunIcon, SwatchIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../context/ThemeContext';

export const MODE_OPTIONS = [
  { id: 'system', label: 'Système', icon: ComputerDesktopIcon, hint: "Suit le réglage de l'appareil" },
  { id: 'light', label: 'Clair', icon: SunIcon, hint: 'Fond clair en permanence' },
  { id: 'dark', label: 'Sombre', icon: MoonIcon, hint: 'Fond sombre, reposant la nuit' },
];

const modeIcon = (mode, resolved) => (mode === 'system' ? ComputerDesktopIcon : resolved === 'dark' ? MoonIcon : SunIcon);

/** Menu déroulant « Système / Clair / Sombre » (barre de navigation, pages publiques). */
export const ThemeModeMenu = ({ className = '', menuClassName = '' }) => {
  const { mode, setMode, resolved } = useTheme();
  const Icon = modeIcon(mode, resolved);
  return (
    <Menu as="div" className={`relative ${className}`}>
      <MenuButton
        aria-label="Choisir le mode d'affichage"
        title="Mode d'affichage"
        className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 dark:text-gray-300 dark:hover:bg-slate-800"
      >
        <Icon className="h-5 w-5" />
      </MenuButton>
      <MenuItems
        transition
        className={`absolute right-0 z-50 mt-2 w-48 origin-top-right rounded-xl bg-white p-1.5 shadow-xl ring-1 ring-black/5 transition focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 dark:bg-slate-900 dark:ring-white/10 ${menuClassName}`}
      >
        {MODE_OPTIONS.map(({ id, label, icon: OptionIcon }) => (
          <MenuItem key={id}>
            <button
              type="button"
              onClick={() => setMode(id)}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 data-[focus]:bg-theme-50 dark:text-gray-200 dark:data-[focus]:bg-slate-800"
            >
              <OptionIcon className={`h-5 w-5 ${mode === id ? 'text-theme-600 dark:text-theme-400' : 'text-gray-400'}`} />
              <span className={mode === id ? 'font-semibold' : ''}>{label}</span>
              {mode === id && <CheckIcon className="ml-auto h-4 w-4 text-theme-600 dark:text-theme-400" />}
            </button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
};

/** Sélecteur 3 boutons (menu du profil). */
export const ThemeModeSegmented = () => {
  const { mode, setMode } = useTheme();
  return (
    <div role="radiogroup" aria-label="Mode d'affichage" className="grid grid-cols-3 gap-1 rounded-lg bg-gray-100 p-1 dark:bg-slate-800">
      {MODE_OPTIONS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={mode === id}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMode(id);
          }}
          className={`flex flex-col items-center gap-0.5 rounded-md py-1.5 text-xs font-medium transition ${
            mode === id
              ? 'bg-white text-theme-600 shadow dark:bg-slate-700 dark:text-theme-300'
              : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white'
          }`}
        >
          <Icon className="h-4 w-4" />
          {label}
        </button>
      ))}
    </div>
  );
};

/** Pastilles de couleur. */
export const ColorSwatches = ({ size = 'h-8 w-8', className = '' }) => {
  const { color, setColor, colors } = useTheme();
  return (
    <div role="radiogroup" aria-label="Couleur du thème" className={`flex flex-wrap gap-2.5 ${className}`}>
      {colors.map((c) => {
        const active = c.id === color.id;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={c.label}
            title={c.label}
            onClick={() => setColor(c.id)}
            style={{ backgroundColor: c.hex }}
            className={`${size} flex items-center justify-center rounded-full text-white transition hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              active ? 'ring-2 ring-offset-2 ring-gray-900 dark:ring-white dark:ring-offset-slate-900' : ''
            }`}
          >
            {active && <CheckIcon className="h-4 w-4 stroke-[3]" />}
          </button>
        );
      })}
    </div>
  );
};

/** « Couleur du thème » en bas de la barre latérale (déroule les couleurs). */
export const ThemeColorPopover = ({ collapsed = false }) => {
  const { color } = useTheme();
  return (
    <Popover className="relative">
      {({ open }) => (
        <>
          <PopoverButton
            title="Couleur du thème"
            className={`flex w-full items-center rounded-md border border-theme-300 bg-white px-2 py-2 text-[13px] text-gray-800 shadow-sm transition hover:border-theme-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-100 ${
              collapsed ? 'justify-center' : 'gap-2'
            } ${open ? 'ring-2 ring-theme-500/40' : ''}`}
          >
            <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-theme-100 text-theme-600 dark:bg-theme-500/20 dark:text-theme-300">
              <SwatchIcon className="h-5 w-5" />
            </span>
            {!collapsed && (
              <>
                <span className="truncate font-medium">Couleur du thème</span>
                <span className="ml-auto h-4 w-4 flex-shrink-0 rounded-full ring-2 ring-white dark:ring-slate-700" style={{ backgroundColor: color.hex }} />
                <ChevronUpIcon className={`h-4 w-4 transition-transform ${open ? '' : 'rotate-180'}`} />
              </>
            )}
          </PopoverButton>
          <PopoverPanel
            transition
            className={`absolute z-50 rounded-xl bg-white p-4 shadow-xl ring-1 ring-black/5 transition data-[closed]:translate-y-1 data-[closed]:opacity-0 dark:bg-slate-900 dark:ring-white/10 ${
              collapsed ? 'bottom-0 left-full ml-3 w-56' : 'bottom-full left-0 right-0 mb-2'
            }`}
          >
            <p className="mb-3 text-center text-sm font-medium text-gray-600 dark:text-gray-300">Choisissez votre couleur</p>
            <ColorSwatches className="justify-center" />
          </PopoverPanel>
        </>
      )}
    </Popover>
  );
};
