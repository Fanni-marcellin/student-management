// src/components/presences/PresenceModal.jsx — consultation / modification d'une présence
import SelectMenu from '../common/SelectMenu';
import { useState, useEffect, useMemo } from 'react';
import { ClipboardDocumentCheckIcon, EyeIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import Modal from '../common/Modal';
import { FieldError } from '../common/FormField';
import { BTN_THEME, BTN_SECONDARY, FIELD, MODAL_BTN } from '../common/buttons';

const INVALID = 'border-red-500 bg-red-50/60 focus:border-red-500 focus:ring-red-500/25 dark:bg-red-950/30';

const validate = (f) => {
  const e = {};
  if (!f.date) e.date = 'La date est obligatoire';
  if (!f.matiere.trim()) e.matiere = 'La matière est obligatoire';
  if (!f.statut) e.statut = 'Le statut est obligatoire';
  return e;
};

const PresenceModal = ({ isOpen, onClose, onSubmit, mode = 'edit', presence }) => {
  const [formData, setFormData] = useState({ date: '', matiere: '', statut: '' });
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const readOnly = mode === 'view';

  useEffect(() => {
    if (presence) {
      setFormData({
        date: presence.date ? new Date(presence.date).toISOString().split('T')[0] : '',
        matiere: presence.matiere || '',
        statut: presence.statut || '',
      });
      setTouched({});
      setServerErrors({});
    }
  }, [presence]);

  const errors = useMemo(() => validate(formData), [formData]);
  const shown = (n) => (touched[n] ? errors[n] : undefined) || serverErrors[n];
  const hasError = Object.keys(errors).length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setServerErrors((prev) => ({ ...prev, [name]: undefined }));
    if (name === 'statut' && value === 'RETARD') toast.warning("Attention : l'étudiant sera marqué en retard");
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const cls = (n) => `${FIELD} mt-1 block w-full ${shown(n) ? INVALID : ''}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly) return onClose();
    setTouched({ date: true, matiere: true, statut: true });
    if (hasError) return undefined;
    setSaving(true);
    try {
      await onSubmit(presence.id, formData);
      onClose();
    } catch (error) {
      if (error?.response?.status === 409) {
        setServerErrors({ matiere: error.response.data?.message || 'Cette présence existe déjà' });
      } else {
        toast.error(error?.response?.data?.message || 'Une erreur est survenue');
      }
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  const HeaderIcon = readOnly ? EyeIcon : ClipboardDocumentCheckIcon;
  const label = 'block text-sm font-medium text-gray-700';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={readOnly ? 'Détails de la présence' : 'Modifier la présence'} size="2xl">
      <div className="mb-4 flex justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-theme-400 to-theme-600 text-white shadow-lg shadow-theme-600/30">
          <HeaderIcon className="h-8 w-8" aria-hidden="true" />
        </span>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className={label}>Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleChange} onBlur={blur} className={cls('date')} disabled={readOnly} aria-invalid={Boolean(shown('date'))} />
          <FieldError>{shown('date')}</FieldError>
        </div>
        <div>
          <label className={label}>Matière</label>
          <input type="text" name="matiere" value={formData.matiere} onChange={handleChange} onBlur={blur} className={cls('matiere')} disabled={readOnly} aria-invalid={Boolean(shown('matiere'))} />
          <FieldError>{shown('matiere')}</FieldError>
        </div>
        <div>
          <label className={label}>Statut</label>
          <SelectMenu
            name="statut"
            value={formData.statut}
            onChange={handleChange}
            disabled={readOnly}
            invalid={Boolean(shown('statut'))}
            placeholder="Sélectionner un statut"
            options={[
              { value: 'PRESENT', label: 'Présent' },
              { value: 'ABSENT', label: 'Absent' },
              { value: 'RETARD', label: 'Retard' },
              { value: 'NULL', label: 'Non renseigné' },
            ]}
          />
          <FieldError>{shown('statut')}</FieldError>
        </div>
        <div className="mt-6 flex flex-col-reverse justify-center gap-3 sm:flex-row">
          <button type="button" onClick={onClose} className={`${BTN_SECONDARY} ${MODAL_BTN}`}>
            {readOnly ? 'Fermer' : 'Annuler'}
          </button>
          {!readOnly && (
            <button type="submit" disabled={hasError || saving} className={`${BTN_THEME} ${MODAL_BTN}`}>
              Enregistrer
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
};
export default PresenceModal;
