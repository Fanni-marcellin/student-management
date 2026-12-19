// src/components/common/LevelTabs.jsx — boutons L1 L2 L3 M1 M2 (couleur = thème choisi).
export const LEVELS = ['L1', 'L2', 'L3', 'M1', 'M2'];

const LevelTabs = ({ value, onChange, levels = LEVELS, className = '' }) => (
  <div role="tablist" aria-label="Niveau" className={`flex flex-wrap gap-2 ${className}`}>
    {levels.map((level) => {
      const active = value === level;
      return (
        <button
          key={level}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(level)}
          className={`cursor-pointer rounded-md px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 ${
            active
              ? 'bg-theme-600 text-white shadow-sm'
              : 'bg-theme-50 text-theme-700 hover:bg-theme-100 dark:bg-slate-800 dark:text-theme-300 dark:hover:bg-slate-700'
          }`}
        >
          {level}
        </button>
      );
    })}
  </div>
);

export default LevelTabs;
