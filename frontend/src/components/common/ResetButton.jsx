// src/components/common/ResetButton.jsx — « Réinitialiser » : efface recherche / filtres sans recharger la page.
import { useState } from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';
import { BTN_SECONDARY } from './buttons';

const ResetButton = ({ onClick, disabled = false, label = 'Réinitialiser', className = '' }) => {
  const [spin, setSpin] = useState(false);
  const handle = () => {
    setSpin(true);
    setTimeout(() => setSpin(false), 600);
    onClick?.();
  };
  return (
    <button type="button" onClick={handle} disabled={disabled} className={`${BTN_SECONDARY} ${className}`} title="Effacer la recherche et les filtres">
      <ArrowPathIcon className={`h-5 w-5 ${spin ? 'animate-spin' : ''}`} aria-hidden="true" />
      {label}
    </button>
  );
};

export default ResetButton;
