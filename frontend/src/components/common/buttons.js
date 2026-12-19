// src/components/common/buttons.js
// Classes partagées : mêmes boutons / champs partout dans l'application.

/** Bouton d'ajout (« Ajouter un étudiant », « Nouvelle … ») : bleu fixe (pas de bleu ciel). */
export const BTN_ADD =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-950';

/** Bouton principal qui suit la couleur du thème (enregistrer, valider…). */
export const BTN_THEME =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md bg-theme-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-theme-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-950';

/** Bouton secondaire (Annuler, Réinitialiser). */
export const BTN_SECONDARY =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-300 bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-gray-100 dark:hover:bg-slate-700';

/** Champ de saisie / sélection de filtre (bordure franche, fond noir en mode sombre). */
export const FIELD =
  'rounded-md border border-gray-400 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-500 transition focus:border-theme-600 focus:outline-none focus:ring-2 focus:ring-theme-500/30 disabled:cursor-not-allowed dark:border-slate-600 dark:bg-black dark:text-white dark:placeholder-slate-500';

/** Largeur commune des boutons de TOUTES les fenêtres modales (Annuler, Enregistrer, Fermer…) : à ajouter aux autres classes. */
export const MODAL_BTN = 'min-w-[9.5rem] px-8';

/** En-tête de TOUS les tableaux : fond gris léger, coins arrondis, texte un peu plus grand.
 *  <thead className={THEAD}><tr><th className={TH}>…</th></tr></thead> */
export const THEAD =
  'bg-slate-100 dark:bg-slate-800/80 [&>tr>th:first-child]:rounded-l-lg [&>tr>th:last-child]:rounded-r-lg';
export const TH = 'whitespace-nowrap px-4 py-3.5 text-left text-[15px] font-semibold text-gray-800 dark:text-gray-100';
