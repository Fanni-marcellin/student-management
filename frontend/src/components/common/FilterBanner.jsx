// src/components/common/FilterBanner.jsx
// Bandeau affiché quand une recherche / un filtre est actif : « 3 résultats trouvés pour "dupont" ».
import { AnimatePresence, motion } from 'framer-motion';
import { FunnelIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

/**
 * active  : true si au moins un filtre/recherche est appliqué
 * count   : nombre de résultats
 * search  : texte recherché (optionnel)
 * filters : ex. ['Niveau L1', 'Date 2026-01-02'] (optionnel)
 */
const FilterBanner = ({ active, count, search = '', filters = [] }) => (
  <AnimatePresence initial={false}>
    {active && (
      <motion.div
        key="banner"
        initial={{ opacity: 0, y: -8, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -8, height: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-4 overflow-hidden"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md border-l-4 border-theme-600 bg-theme-50 px-4 py-3 text-sm font-semibold text-theme-800 dark:bg-slate-900 dark:text-theme-200">
          {search ? <MagnifyingGlassIcon className="h-5 w-5 flex-shrink-0" /> : <FunnelIcon className="h-5 w-5 flex-shrink-0" />}
          <span>
            {count} résultat{count > 1 ? 's' : ''} trouvé{count > 1 ? 's' : ''}
            {search ? ` pour « ${search} »` : ''}
          </span>
          {filters.map((f) => (
            <span key={f} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-theme-700 ring-1 ring-theme-200 dark:bg-slate-800 dark:text-theme-300 dark:ring-slate-700">
              {f}
            </span>
          ))}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default FilterBanner;
