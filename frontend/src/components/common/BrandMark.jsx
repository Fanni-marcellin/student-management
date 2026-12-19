// src/components/common/BrandMark.jsx — pastille-icône de l'application (à gauche du nom).
import { ClipboardDocumentCheckIcon } from '@heroicons/react/24/solid';

const BrandMark = ({ className = 'h-12 w-12' }) => (
  <span className={`flex flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-theme-500 to-theme-800 text-white shadow-lg shadow-theme-600/30 ${className}`}>
    <ClipboardDocumentCheckIcon className="h-3/5 w-3/5" aria-hidden="true" />
  </span>
);

export default BrandMark;
