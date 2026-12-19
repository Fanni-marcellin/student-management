// src/components/common/Pager.jsx — pagination (Page précédente / numéros / Page suivante), couleur = thème.
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const nav =
  'inline-flex cursor-pointer items-center gap-1 rounded-md border border-theme-600 px-4 py-2 text-sm font-semibold text-theme-700 transition-colors hover:bg-theme-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-400 dark:text-theme-300 dark:hover:bg-slate-800 dark:disabled:border-slate-700 dark:disabled:bg-slate-900 dark:disabled:text-slate-600';

const Pager = ({ page, totalPages, onChange, className = '' }) => {
  if (!totalPages || totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav aria-label="Pagination" className={`mt-4 flex flex-wrap items-center justify-center gap-2 ${className}`}>
      <button type="button" className={nav} disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ChevronLeftIcon className="h-4 w-4" /> Page précédente
      </button>
      {pages.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={`h-10 min-w-[2.5rem] cursor-pointer rounded-md border px-3 text-sm font-semibold transition-colors ${
            n === page
              ? 'border-theme-600 bg-theme-600 text-white'
              : 'border-theme-300 text-theme-700 hover:bg-theme-100 dark:border-slate-600 dark:text-theme-300 dark:hover:bg-slate-800'
          }`}
        >
          {n}
        </button>
      ))}
      <button type="button" className={nav} disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Page suivante <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  );
};

export default Pager;
