// src/components/absences/AbsenceModal.jsx — consultation d'une absence
import { EyeIcon } from '@heroicons/react/24/outline';
import Modal from '../common/Modal';
import { BTN_SECONDARY, FIELD, MODAL_BTN } from '../common/buttons';

const AbsenceModal = ({ isOpen, onClose, absence }) => {
  const date = absence?.date ? new Date(absence.date).toISOString().split('T')[0] : '';
  const label = 'block text-sm font-medium text-gray-700';
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Détails de l'absence" size="xl">
      <div className="mb-4 flex justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-theme-400 to-theme-600 text-white shadow-lg shadow-theme-600/30">
          <EyeIcon className="h-8 w-8" aria-hidden="true" />
        </span>
      </div>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <div>
          <label className={label}>Date</label>
          <input type="date" name="date" value={date} readOnly disabled className={`${FIELD} mt-1 block w-full`} />
        </div>
        <div>
          <label className={label}>Matière</label>
          <input type="text" name="matiere" value={absence?.matiere || ''} readOnly disabled className={`${FIELD} mt-1 block w-full`} />
        </div>
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={onClose} className={`${BTN_SECONDARY} ${MODAL_BTN}`}>
            Fermer
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AbsenceModal;
