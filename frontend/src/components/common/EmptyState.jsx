// src/components/common/EmptyState.jsx
// Zone « aucune donnée / aucun résultat » affichée SOUS l'en-tête du tableau (qui reste visible).
// Props : filtered (bool), entity ("étudiant", "enseignant"…), onReset, title, description, tips, icon
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowPathIcon,
  CalendarDaysIcon,
  ChartBarIcon,
  FunnelIcon,
  InboxIcon,
  MagnifyingGlassIcon,
  PlusCircleIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline';

const defaultTips = (filtered) =>
  filtered
    ? [
        { icon: FunnelIcon, title: 'Vérifiez vos filtres', text: 'Essayez un autre niveau, une autre date, une autre matière ou un autre statut.' },
        { icon: PencilSquareIcon, title: 'Vérifiez la saisie', text: 'Raccourcissez ou modifiez les mots de votre recherche.' },
        { icon: PlusCircleIcon, title: 'Aucune donnée ?', text: 'Il n’y a peut-être encore rien d’enregistré pour ces critères.' },
      ]
    : [
        { icon: PlusCircleIcon, title: 'Ajoutez un élément', text: 'Utilisez le bouton « Ajouter » en haut à droite pour commencer.' },
        { icon: CalendarDaysIcon, title: 'Changez de niveau', text: 'Les données sont classées par niveau, de la L1 au M2.' },
        { icon: ChartBarIcon, title: 'Suivez vos chiffres', text: 'Le tableau de bord se met à jour dès le premier ajout.' },
      ];

const EmptyState = ({ filtered = false, entity, title, description, onReset, icon: Icon, tips }) => {
  const reduced = useReducedMotion();
  const Glyph = Icon || (filtered ? MagnifyingGlassIcon : InboxIcon);
  const cards = tips || defaultTips(filtered);
  const heading = title || (filtered ? `Aucun ${entity || 'résultat'} trouvé` : 'Aucune donnée disponible');
  const float = (d) => (reduced ? undefined : { y: [0, -9, 0], rotate: [0, 6, -6, 0] });
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="flex flex-col items-center overflow-hidden px-4 py-10 text-center">
      <div className="relative mb-6 flex h-40 w-40 items-center justify-center">
        <motion.span aria-hidden="true" className="absolute inset-0 rounded-full bg-gradient-to-br from-theme-200 to-fuchsia-200 opacity-70 dark:from-theme-500/20 dark:to-fuchsia-500/10" animate={reduced ? undefined : { scale: [1, 1.08, 1] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />
        <span aria-hidden="true" className="absolute inset-5 rounded-full bg-gradient-to-br from-theme-300 to-theme-500 opacity-70 dark:opacity-40" />
        <motion.span className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-theme-400 to-theme-600 text-white shadow-xl shadow-theme-600/30" animate={float()} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
          <Glyph className="h-12 w-12" aria-hidden="true" />
        </motion.span>
        <motion.span aria-hidden="true" className="absolute -right-2 top-1 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-fuchsia-500 shadow-md dark:bg-slate-800" animate={float()} transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}>
          <CalendarDaysIcon className="h-5 w-5" />
        </motion.span>
        <motion.span aria-hidden="true" className="absolute -left-3 bottom-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-theme-600 shadow-md dark:bg-slate-800" animate={float()} transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}>
          <ChartBarIcon className="h-5 w-5" />
        </motion.span>
      </div>

      <h3 className="bg-gradient-to-r from-theme-600 to-fuchsia-500 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">{heading}</h3>
      <p className="mt-3 max-w-xl text-base text-gray-600 sm:text-lg">
        {description || (filtered ? (
          <>Aucun {entity || 'élément'} ne correspond à votre <b className="text-theme-600">recherche</b> ou à vos <b className="text-fuchsia-500">filtres</b>.</>
        ) : (
          <>Rien à afficher pour le moment : les éléments que vous <b className="text-theme-600">ajouterez</b> apparaîtront <b className="text-fuchsia-500">ici</b>.</>
        ))}
      </p>

      <div className="mt-8 grid w-full max-w-4xl gap-4 text-left sm:grid-cols-3">
        {cards.map(({ icon: TipIcon, title: t, text }, i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.1 }} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-theme-100 text-theme-600 dark:bg-theme-500/20 dark:text-theme-300"><TipIcon className="h-5 w-5" /></span>
              <p className="font-bold text-gray-900">{t}</p>
            </div>
            <p className="mt-2 text-sm text-gray-500">{text}</p>
          </motion.div>
        ))}
      </div>

      {filtered && onReset && (
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} type="button" onClick={onReset} className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-theme-500 to-fuchsia-500 px-7 py-3 font-semibold text-white shadow-lg shadow-theme-600/25">
          <ArrowPathIcon className="h-5 w-5" /> Essayez de modifier vos filtres
        </motion.button>
      )}
    </motion.div>
  );
};

export default EmptyState;
