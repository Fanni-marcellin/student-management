// src/components/retards/RetardModal.jsx — consultation / modification d'un retard
import { useState, useEffect, useMemo } from 'react';
import { ClockIcon, EyeIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import Modal from '../common/Modal';
import { FieldError } from '../common/FormField';
import { BTN_THEME, BTN_SECONDARY, FIELD, MODAL_BTN } from '../common/buttons';

const INVALID = 'border-red-500 bg-red-50/60 focus:border-red-500 focus:ring-red-500/25 dark:bg-red-950/30';

const validate = (f) => {
  const e = {};
  if (!f.heureArrivee) e.heureArrivee = "L'heure d'arrivée est obligatoire";
  if (!f.motif.trim()) e.motif = 'Le motif est obligatoire';
  return e;
};

const RetardModal = ({ isOpen, onClose, onSubmit, mode = 'edit', retard }) => {
  const [formData, setFormData] = useState({ heureArrivee: '', motif: '' });
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const readOnly = mode === 'view';

  useEffect(() => {
    if (retard) {
      const date = new Date(retard.heureArrivee);
      const valid = !Number.isNaN(date.getTime());
      setFormData({
        heureArrivee: valid ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : '',
        motif: retard.motif || '',
      });
      setTouched({});
      setServerErrors({});
    }
  }, [retard]);

  const errors = useMemo(() => validate(formData), [formData]);
  const shown = (n) => (touched[n] ? errors[n] : undefined) || serverErrors[n];
  const hasError = Object.keys(errors).length > 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setServerErrors((prev) => ({ ...prev, [name]: undefined }));
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const cls = (n) => `${FIELD} mt-1 block w-full ${shown(n) ? INVALID : ''}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly) return onClose();
    setTouched({ heureArrivee: true, motif: true });
    if (hasError) return undefined;
    setSaving(true);
    try {
      const [hours, minutes] = formData.heureArrivee.split(':');
      const dateArrivee = new Date(retard.date);
      dateArrivee.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
      await onSubmit(retard.id, {
        heureArrivee: dateArrivee.toISOString(),
        motif: formData.motif,
        date: new Date(retard.date).toISOString(),
        matiere: retard.matiere,
      });
      onClose();
    } catch (error) {
      if (error?.response?.status === 409) {
        setServerErrors({ motif: error.response.data?.message || 'Ce retard existe déjà' });
      } else {
        toast.error(error?.response?.data?.message || 'Une erreur est survenue');
      }
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  const HeaderIcon = readOnly ? EyeIcon : ClockIcon;
  const label = 'block text-sm font-medium text-gray-700';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={readOnly ? 'Détails du retard' : 'Modifier le retard'} size="2xl">
      <div className="mb-4 flex justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-theme-400 to-theme-600 text-white shadow-lg shadow-theme-600/30">
          <HeaderIcon className="h-8 w-8" aria-hidden="true" />
        </span>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className={label}>Heure d'arrivée</label>
          <input type="time" name="heureArrivee" value={formData.heureArrivee} onChange={handleChange} onBlur={blur} className={cls('heureArrivee')} disabled={readOnly} aria-invalid={Boolean(shown('heureArrivee'))} />
          <FieldError>{shown('heureArrivee')}</FieldError>
        </div>
        <div>
          <label className={label}>Motif</label>
          <input type="text" name="motif" value={formData.motif} onChange={handleChange} onBlur={blur} className={cls('motif')} disabled={readOnly} aria-invalid={Boolean(shown('motif'))} />
          <FieldError>{shown('motif')}</FieldError>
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

export default RetardModal;
