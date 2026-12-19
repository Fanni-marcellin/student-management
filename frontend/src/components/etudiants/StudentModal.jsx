// src/components/etudiants/StudentModal.jsx
import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { createEtudiant, updateEtudiant, assetUrl, checkEtudiantExists } from '../../services/api';
import { compressImage } from '../../utils/image';
import { toast } from 'react-toastify';
import { CameraIcon, UserPlusIcon, PencilSquareIcon, IdentificationIcon } from '@heroicons/react/24/outline';
import LevelSelect from '../common/LevelSelect';
import { useOperation } from '../common/OperationProvider';
import { useUniqueField } from '../../hooks/useUniqueField';
import { BTN_ADD, BTN_SECONDARY, FIELD, MODAL_BTN } from '../common/buttons';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ERR = 'border-red-500 focus:border-red-500 focus:ring-red-500/30';

// Format / champ requis, vérifié champ par champ
const formatError = (name, v) => {
  const value = (v ?? '').toString().trim();
  if (name === 'niveau') return value ? '' : 'Le niveau est obligatoire';
  if (!value) return 'Ce champ est obligatoire';
  if ((name === 'cin' || name === 'telephone') && !/^\d{10}$/.test(value)) {
    return name === 'cin' ? 'Le CIN doit contenir exactement 10 chiffres' : 'Le téléphone doit contenir exactement 10 chiffres';
  }
  if (name === 'email' && !EMAIL_RE.test(value)) return "Format d'adresse e-mail invalide";
  return '';
};

const Err = ({ text }) => (text ? <p className="mt-1 text-xs font-medium text-red-600" role="alert">{text}</p> : null);

const StudentModal = ({ isOpen, onClose, onSubmit, mode = 'add', student }) => {
  const defaultFormData = {
    numeroInscription: '',
    nomComplet: '',
    cin: '',
    niveau: '',
    telephone: '',
    email: '',
    photo: null,
  };

  const { run } = useOperation();
  const [formData, setFormData] = useState(defaultFormData);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});

  const checkEnabled = isOpen && mode !== 'view';
  const excludeId = mode === 'edit' ? student?.id : undefined;
  const numero = useUniqueField({
    value: formData.numeroInscription,
    check: (v) => checkEtudiantExists({ field: 'numeroInscription', value: v, excludeId }),
    message: "Ce numéro d'inscription est déjà utilisé",
    enabled: checkEnabled,
  });
  const cin = useUniqueField({
    value: formData.cin,
    check: (v) => checkEtudiantExists({ field: 'cin', value: v, excludeId }),
    message: 'Ce CIN est déjà utilisé',
    enabled: checkEnabled && /^\d{10}$/.test(formData.cin),
  });
  const email = useUniqueField({
    value: formData.email,
    check: (v) => checkEtudiantExists({ field: 'email', value: v, excludeId }),
    message: 'Cette adresse e-mail est déjà utilisée',
    enabled: checkEnabled && EMAIL_RE.test(formData.email),
  });
  const dup = { numeroInscription: numero.error, cin: cin.error, email: email.error };

  useEffect(() => {
    setTouched({});
    setServerErrors({});
    if (mode === 'add') {
      setFormData(defaultFormData);
      setPhotoPreview(null);
    } else if (student && (mode === 'edit' || mode === 'view')) {
      setFormData({
        numeroInscription: student.numeroInscription || '',
        nomComplet: student.nomComplet || '',
        cin: student.cin || '',
        niveau: student.niveau || '',
        email: student.email || '',
        telephone: student.telephone || '',
      });
      setPhotoPreview(assetUrl(student.photo));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, student, isOpen]);

  // Erreur affichée sous un champ : doublon en direct > erreur serveur > format (après sortie du champ)
  const errorOf = (name) => {
    if (mode === 'view') return '';
    if (dup[name]) return dup[name];
    if (serverErrors[name]) return serverErrors[name];
    return touched[name] ? formatError(name, formData[name]) : '';
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setServerErrors((er) => (er[name] ? { ...er, [name]: '' } : er));
  };

  const handlePhotoChange = async (e) => {
    const original = e.target.files[0];
    if (original) {
      if (!original.type.startsWith('image/')) {
        toast.error('Le fichier doit être une image');
        return;
      }
      if (original.size > 10 * 1024 * 1024) {
        toast.error('La taille de l\'image ne doit pas dépasser 10MB');
        return;
      }
      const file = await compressImage(original);
      setFormData(prev => ({ ...prev, photo: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const fieldsToCheck = ['numeroInscription', 'nomComplet', 'cin', 'niveau', 'telephone', 'email'];
  const hasDup = Boolean(numero.error || cin.error || email.error);
  // Enregistrer reste désactivé tant qu'une erreur (doublon, serveur, format visible) est affichée
  const hasError = hasDup || fieldsToCheck.some((f) => errorOf(f));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'view') {
      onClose();
      return;
    }
    setTouched(Object.fromEntries(fieldsToCheck.map((f) => [f, true])));
    if (hasDup || fieldsToCheck.some((f) => formatError(f, formData[f]))) {
      toast.error('Veuillez corriger les champs en rouge');
      return;
    }
    try {
      setIsSubmitting(true);
      const payload = { ...formData };
      const response = await run(mode === 'add' ? 'create' : 'update', () =>
        mode === 'add' ? createEtudiant(payload) : updateEtudiant(student.id, payload)
      );
      onSubmit(response.data);
      setFormData(defaultFormData);
      setPhotoPreview(null);
      onClose();
    } catch (error) {
      const data = error.response?.data || {};
      const message = data.message || 'Une erreur est survenue';
      if (data.field) setServerErrors((er) => ({ ...er, [data.field]: message }));
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const ModalIcon = mode === 'add' ? UserPlusIcon : mode === 'edit' ? PencilSquareIcon : IdentificationIcon;
  const getModalTitle = () => {
    const text = mode === 'add' ? 'Ajouter un étudiant' : mode === 'edit' ? 'Modifier un étudiant' : "Détails de l'étudiant";
    return (
      <span className="inline-flex items-center justify-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-theme-500 to-theme-700 text-white shadow-lg shadow-theme-600/30">
          <ModalIcon className="h-6 w-6" aria-hidden="true" />
        </span>
        {text}
      </span>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={getModalTitle()}>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="-mt-2 w-48 h-48 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = '/placeholder.png';
                    setPhotoPreview(null);
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="flex flex-col items-center gap-1">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-slate-300 dark:bg-slate-800 dark:ring-slate-600">
                      <CameraIcon className="h-9 w-9 text-slate-700 dark:text-slate-100" strokeWidth={1.8} />
                    </span>
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Ajouter une photo</span>
                  </span>
                </div>
              )}
            </div>
            {mode !== 'view' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isSubmitting}
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Numéro d'inscription</label>
            <input
              type="text"
              name="numeroInscription"
              value={formData.numeroInscription}
              onChange={handleChange}
              onBlur={blur}
              className={`${FIELD} mt-1 w-full ${errorOf('numeroInscription') ? FIELD_ERR : ''}`}
              disabled={mode === 'view'}
            />
            <Err text={errorOf('numeroInscription')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">CIN</label>
            <input
              type="text"
              name="cin"
              value={formData.cin}
              onChange={handleChange}
              onBlur={blur}
              className={`${FIELD} mt-1 w-full ${errorOf('cin') ? FIELD_ERR : ''}`}
              disabled={mode === 'view'}
            />
            <Err text={errorOf('cin')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nom complet</label>
            <input
              type="text"
              name="nomComplet"
              value={formData.nomComplet}
              onChange={handleChange}
              onBlur={blur}
              className={`${FIELD} mt-1 w-full ${errorOf('nomComplet') ? FIELD_ERR : ''}`}
              disabled={mode === 'view'}
            />
            <Err text={errorOf('nomComplet')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={blur}
              className={`${FIELD} mt-1 w-full ${errorOf('email') ? FIELD_ERR : ''}`}
              disabled={mode === 'view'}
            />
            <Err text={errorOf('email')} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Téléphone</label>
            <input
              type="tel"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              onBlur={blur}
              className={`${FIELD} mt-1 w-full ${errorOf('telephone') ? FIELD_ERR : ''}`}
              disabled={mode === 'view'}
            />
            <Err text={errorOf('telephone')} />
          </div>
          {/* Niveau : modifiable en ajout ET en modification (permet de faire passer un étudiant de L1 à L2…) */}
          {(
            <div>
              <label className="block text-sm font-medium text-gray-700">Niveau</label>
              <LevelSelect name="niveau" value={formData.niveau} onChange={handleChange} disabled={mode === 'view'} />
              <Err text={errorOf('niveau')} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onClose} className={`${BTN_SECONDARY} ${MODAL_BTN} mt-4`}>
            {mode === 'view' ? 'Fermer' : 'Annuler'}
          </button>
          {mode !== 'view' && (
            <button type="submit" disabled={isSubmitting || hasError} className={`${BTN_ADD} ${MODAL_BTN} mt-4`}>
              {mode === 'edit' ? 'Modifier' : 'Enregistrer'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default StudentModal;
