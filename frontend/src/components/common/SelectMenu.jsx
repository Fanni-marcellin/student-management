// src/components/common/SelectMenu.jsx — liste déroulante PERSONNALISÉE (remplace les <select> natifs).
// Le panneau est toujours aussi large que le champ : plus de débordement sur mobile.
// Couleurs fixes (indépendantes de la couleur du thème) : clair en mode clair, sombre en mode sombre.
// Props : value, onChange(e) (reçoit { target: { name, value } }), options [{ value, label }], placeholder, name, disabled, className, invalid
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

const TRIGGER =
  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border bg-white px-3 py-2.5 text-left text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-black dark:text-white dark:hover:bg-slate-900';

const SelectMenu = ({ value, onChange, options, placeholder = 'Sélectionner', name = '', disabled = false, className = '', invalid = false, ariaLabel }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const current = options.find((o) => o.value === value);
  const pick = (v) => {
    onChange({ target: { name, value: v } });
    setOpen(false);
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={`${TRIGGER} ${invalid ? 'border-red-500' : 'border-gray-300 dark:border-slate-600'}`}
      >
        <span className={`truncate ${current ? '' : 'text-gray-400'}`}>{current ? current.label : placeholder}</span>
        <ChevronDownIcon className={`h-4 w-4 flex-shrink-0 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 z-30 mt-1 max-h-64 overflow-y-auto overflow-x-hidden rounded-md bg-white py-1 shadow-xl ring-1 ring-gray-200 dark:bg-slate-900 dark:ring-slate-700"
          >
            {options.map((o, i) => (
              <motion.li
                key={o.value}
                role="option"
                aria-selected={value === o.value}
                initial={{ opacity: 0, y: -14, x: -10 }}
                animate={{ opacity: 1, y: 0, x: 0 }}
                transition={{ delay: Math.min(i, 8) * 0.07, duration: 0.26, ease: 'easeOut' }}
                onClick={() => pick(o.value)}
                className={`flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-sm transition-colors ${
                  value === o.value
                    ? 'bg-slate-200 font-semibold text-gray-900 dark:bg-slate-700 dark:text-white'
                    : 'text-gray-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">{o.label}</span>
                {value === o.value && <CheckIcon className="h-4 w-4 flex-shrink-0" />}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SelectMenu;
