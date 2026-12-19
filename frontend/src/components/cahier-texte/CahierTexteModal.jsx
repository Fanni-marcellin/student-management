// src/components/cahier-texte/CahierTexteModal.jsx
import SelectMenu from '../common/SelectMenu';
import { useEffect, useState } from 'react';
import { BookOpenIcon, ClipboardDocumentListIcon, PencilSquareIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import Modal from '../common/Modal';
import LevelSelect from '../common/LevelSelect';
import { FieldError, TextField } from '../common/FormField';
import { useOperation } from '../common/OperationProvider';
import { BTN_SECONDARY, BTN_THEME, MODAL_BTN } from '../common/buttons';
import { createCahierTexte, updateCahierTexte } from '../../services/api';

const EMPTY = { heures: '', matiere: '', contenu: '', signature: '', date: '', enseignantId: '', niveau: '' };


const validate = (f, mode) => {
  const e = {};
  if (!String(f.heures).trim()) e.heures = 'Les heures sont obligatoires.';
  if (!f.matiere.trim()) e.matiere = 'La matière est obligatoire.';
  if (!f.contenu.trim()) e.contenu = 'Le contenu est obligatoire.';
  if (!f.signature.trim()) e.signature = 'La signature est obligatoire.';
  if (!f.date) e.date = 'La date est obligatoire.';
  if (!f.enseignantId) e.enseignantId = 'Veuillez sélectionner un enseignant.';
  if (!f.niveau) e.niveau = 'Veuillez sélectionner un niveau.';
  return e;
};

const CahierTexteModal = ({ isOpen, onClose, onSubmit, mode = 'add', cahierTexte, enseignants = [] }) => {
  const [formData, setFormData] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const { run } = useOperation();
  const readOnly = mode === 'view';

  useEffect(() => {
    setErrors({});
    if (mode === 'add' || !cahierTexte) {
      setFormData(EMPTY);
    } else {
      setFormData({
        heures: cahierTexte.heures || '',
        matiere: cahierTexte.matiere || '',
        contenu: cahierTexte.contenu || '',
        signature: cahierTexte.signature || '',
        date: cahierTexte.date ? new Date(cahierTexte.date).toISOString().split('T')[0] : '',
        enseignantId: cahierTexte.enseignantId || '',
        niveau: cahierTexte.niveau || '',
      });
    }
  }, [mode, cahierTexte, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly) {
      onClose();
      return;
    }
    const found = validate(formData, mode);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = formData;
    onClose();
    try {
      await run(mode === 'add' ? 'create' : 'update', () =>
        mode === 'add' ? createCahierTexte(payload) : updateCahierTexte(cahierTexte.id, payload)
      );
      onSubmit(payload);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Une erreur est survenue');
    }
  };

  const Icon = mode === 'add' ? BookOpenIcon : mode === 'edit' ? PencilSquareIcon : ClipboardDocumentListIcon;
  const text = mode === 'add' ? 'Ajouter un cahier de texte' : mode === 'edit' ? 'Modifier un cahier de texte' : 'Détails du cahier de texte';
  const title = (
    <span className="inline-flex items-center justify-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-theme-500 to-theme-700 text-white shadow-lg shadow-theme-600/30">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      {text}
    </span>
  );

  const field = (name, label, type = 'text') => (
    <TextField label={label} name={name} type={type} value={formData[name]} onChange={handleChange} error={errors[name]} disabled={readOnly} required={!readOnly} />
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {field('heures', 'Heures')}
          {field('matiere', 'Matière')}
          {field('contenu', 'Contenu')}
          {field('signature', 'Signature')}
          {field('date', 'Date', 'date')}
          <div>
            <label htmlFor="ct-enseignant" className="mb-1.5 block text-sm font-medium text-gray-800">
              Nom Enseignant{!readOnly && <span className="ml-0.5 text-red-500">*</span>}
            </label>
            <SelectMenu
              name="enseignantId"
              value={formData.enseignantId}
              onChange={handleChange}
              disabled={readOnly}
              invalid={Boolean(errors.enseignantId)}
              placeholder="Sélectionner un enseignant"
              options={enseignants.map((en) => ({ value: en.id, label: en.nomComplet }))}
            />
            <FieldError>{errors.enseignantId}</FieldError>
          </div>
          {(
            <div>
              <span className="block text-sm font-medium text-gray-800">
                Niveau<span className="ml-0.5 text-red-500">*</span>
              </span>
              <LevelSelect value={formData.niveau} onChange={handleChange} disabled={readOnly} />
              <FieldError>{errors.niveau}</FieldError>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse items-center justify-center gap-3 pt-2 sm:flex-row">
          <button type="button" onClick={onClose} className={`${BTN_SECONDARY} ${MODAL_BTN}`}>
            {readOnly ? 'Fermer' : 'Annuler'}
          </button>
          {!readOnly && (
            <button type="submit" className={`${BTN_THEME} ${MODAL_BTN}`}>
              {mode === 'edit' ? 'Modifier' : 'Enregistrer'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default CahierTexteModal;
