// src/components/common/ActionButtons.jsx
// Boutons d'action ronds (Voir / Modifier / Supprimer) — identiques sur TOUTES les pages.
// Pour changer la TAILLE : modifiez `SIZE` ci-dessous (h-10 w-10 = 40 px, icône h-5 w-5 = 20 px).
import { EyeIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';

const SIZE = 'h-10 w-10';
const ICON = 'h-5 w-5';

const VARIANTS = {
  view: { icon: EyeIcon, label: 'Voir les détails', color: 'bg-blue-500 hover:bg-blue-600 focus-visible:ring-blue-400' },
  edit: { icon: PencilSquareIcon, label: 'Modifier', color: 'bg-green-500 hover:bg-green-600 focus-visible:ring-green-400' },
  delete: { icon: TrashIcon, label: 'Supprimer', color: 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-400' },
};

export const ActionButton = ({ variant, onClick, label, disabled = false }) => {
  const { icon: Icon, label: defaultLabel, color } = VARIANTS[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label || defaultLabel}
      aria-label={label || defaultLabel}
      className={`inline-flex ${SIZE} flex-shrink-0 cursor-pointer items-center justify-center rounded-full text-white shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-950 ${color}`}
    >
      <Icon className={ICON} aria-hidden="true" />
    </button>
  );
};

/** Ex. : <ActionGroup onView={…} onEdit={…} onDelete={…} /> (n'affiche que les actions fournies) */
export const ActionGroup = ({ onView, onEdit, onDelete, viewLabel, editLabel, deleteLabel }) => (
  <div className="flex items-center gap-2">
    {onView && <ActionButton variant="view" onClick={onView} label={viewLabel} />}
    {onEdit && <ActionButton variant="edit" onClick={onEdit} label={editLabel} />}
    {onDelete && <ActionButton variant="delete" onClick={onDelete} label={deleteLabel} />}
  </div>
);
