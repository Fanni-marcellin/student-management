// src/components/enseignants/EnseignantModal.jsx
import React, { useState, useEffect } from 'react';
import { BTN_ADD, BTN_SECONDARY, FIELD, MODAL_BTN } from '../common/buttons';
import Modal from '../common/Modal';
import { createEnseignant, updateEnseignant, assetUrl, checkEnseignantExists } from '../../services/api';
import { compressImage } from '../../utils/image';
import { toast } from 'react-toastify';
import { CameraIcon, UserPlusIcon, PencilSquareIcon, EyeIcon } from '@heroicons/react/24/outline';
import { useOperation } from '../common/OperationProvider';
import { useUniqueField } from '../../hooks/useUniqueField';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ERR = 'border-red-500 focus:border-red-500 focus:ring-red-500/30';
const FIELDS = ['numeroEns', 'nomComplet', 'adresse', 'telephone', 'email'];

// Format / champ requis, vérifié champ par champ
const formatError = (name, v) => {
  const value = (v ?? '').toString().trim();
  if (!value) return 'Ce champ est obligatoire';
  if (name === 'telephone' && !/^\d{10}$/.test(value)) return 'Le téléphone doit contenir exactement 10 chiffres';
  if (name === 'email' && !EMAIL_RE.test(value)) return "Format d'adresse e-mail invalide";
  return '';
};

const Err = ({ text }) => (text ? <p className="mt-1 text-xs font-medium text-red-600" role="alert">{text}</p> : null);

const defaultFormData = { numeroEns: '', nomComplet: '', adresse: '', telephone: '', email: '', photo: null };

const EnseignantModal = ({ isOpen, onClose, onSubmit, mode = 'add', enseignant }) => {
  const { run } = useOperation();
  const [formData, setFormData] = useState(defaultFormData);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});

  const checkEnabled = isOpen && mode !== 'view';
  const excludeId = mode === 'edit' ? enseignant?.id : undefined;
  const numero = useUniqueField({
    value: formData.numeroEns,
    check: (v) => checkEnseignantExists({ field: 'numeroEns', value: v, excludeId }),
    message: "Ce numéro d'enseignant est déjà utilisé",
    enabled: checkEnabled,
  });
  const email = useUniqueField({
    value: formData.email,
    check: (v) => checkEnseignantExists({ field: 'email', value: v, excludeId }),
    message: 'Cette adresse e-mail est déjà utilisée',
    enabled: checkEnabled && EMAIL_RE.test(formData.email),
  });
  const dup = { numeroEns: numero.error, email: email.error };

  useEffect(() => {
    setTouched({});
    setServerErrors({});
    if (mode === 'add') {
      setFormData(defaultFormData);
      setPhotoPreview(null);
    } else if (enseignant && (mode === 'edit' || mode === 'view')) {
      setFormData({
        numeroEns: enseignant.numeroEns || '',
        nomComplet: enseignant.nomComplet || '',
        telephone: enseignant.telephone || '',
        adresse: enseignant.adresse || '',
        email: enseignant.email || '',
      });
      setPhotoPreview(assetUrl(enseignant.photo));
    }
  }, [mode, enseignant, isOpen]);

  // Erreur affichée sous un champ : doublon en direct > erreur serveur > format (après sortie du champ)
  const errorOf = (name) => {
    if (mode === 'view') return '';
    if (dup[name]) return dup[name];
    if (serverErrors[name]) return serverErrors[name];
    return touched[name] ? formatError(name, formData[name]) : '';
  };
  const blur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));
  const hasError = FIELDS.some((f) => errorOf(f));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
        toast.error("La taille de l'image ne doit pas dépasser 10MB");
        return;
      }
      // L'image est réduite avant l'envoi (envoi rapide, stockage léger)
      const file = await compressImage(original);
      setFormData((prev) => ({ ...prev, photo: file }));
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'view') {
      onClose();
      return;
    }
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
    if (numero.error || email.error || FIELDS.some((f) => formatError(f, formData[f]))) {
      toast.error('Veuillez corriger les champs en rouge');
      return;
    }
    try {
      setIsSubmitting(true);
      // `photo` doit rester un vrai fichier (File) pour être envoyé au serveur
      const payload = { ...formData };
      const response = await run(mode === 'add' ? 'create' : 'update', () =>
        mode === 'add' ? createEnseignant(payload) : updateEnseignant(enseignant.id, payload)
      );
      // On transmet à la liste l'enseignant renvoyé par le serveur (id et URL de photo réels)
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

  const ModalIcon = mode === 'add' ? UserPlusIcon : mode === 'edit' ? PencilSquareIcon : EyeIcon;
  const getModalTitle = () => {
    const text = mode === 'add' ? 'Ajouter un enseignant' : mode === 'edit' ? 'Modifier un enseignant' : "Détails de l'enseignant";
    return (
      <span className="inline-flex items-center justify-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-theme-500 to-theme-700 text-white shadow-lg shadow-theme-600/30">
          <ModalIcon className="h-6 w-6" aria-hidden="true" />
        </span>
        {text}
      </span>
    );
  };

  const input = (name, label, type = 'text') => (
    <div>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={handleChange}
        onBlur={blur}
        className={`${FIELD} mt-1 w-full ${errorOf(name) ? FIELD_ERR : ''}`}
        disabled={mode === 'view'}
      />
      <Err text={errorOf(name)} />
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={getModalTitle()}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <div className="-mt-2 h-48 w-48 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.target.src = '/placeholder.png';
                    setPhotoPreview(null);
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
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
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" disabled={isSubmitting} />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {input('numeroEns', "Numéro d'enseignant")}
          {input('nomComplet', 'Nom complet')}
          {input('adresse', 'Adresse')}
          {input('telephone', 'Téléphone', 'tel')}
          {input('email', 'Email', 'email')}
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

export default EnseignantModal;
