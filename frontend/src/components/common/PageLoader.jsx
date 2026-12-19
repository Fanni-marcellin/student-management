// src/components/common/PageLoader.jsx — UN SEUL indicateur de chargement, affiché uniquement à la 1re ouverture d'une page.
const PageLoader = ({ label = 'Chargement…' }) => (
  <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3" role="status" aria-live="polite">
    <span className="h-10 w-10 animate-spin rounded-full border-4 border-theme-200 border-t-theme-600" />
    <span className="text-sm text-gray-500">{label}</span>
  </div>
);

export default PageLoader;
