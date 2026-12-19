// src/components/profil/Profil.jsx
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  ArrowUpTrayIcon,
  CameraIcon,
  CalendarIcon,
  ClockIcon,
  EnvelopeIcon,
  KeyIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import Avatar from '../common/Avatar';
import { BTN_THEME } from '../common/buttons';
import { FormAlert, PasswordField, PasswordStrength, TextField } from '../common/FormField';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { compressImage } from '../../utils/image';
import { formatDate, formatDateTime, isEmail, isStrongPassword, PASSWORD_HINT, PASSWORD_RULES } from '../../utils/format';

const TABS = [
  { id: 'infos', label: 'Informations personnelles', icon: UserIcon },
  { id: 'security', label: 'Sécurité', icon: ShieldCheckIcon },
];

const SaveButton = ({ loading, children, ...props }) => (
  <button
    type="submit"
    disabled={loading}
    className={BTN_THEME}
    {...props}
  >
    {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <CheckIcon className="h-4 w-4" />}
    {children}
  </button>
);

const InfosTab = () => {
  const { user, updateUser } = useAuth();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ nom: user?.nom || '', prenom: user?.prenom || '', email: user?.email || '', telephone: user?.telephone || '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fullName = `${user?.prenom || ''} ${user?.nom || ''}`.trim();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError('');
  };

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast.error('Le fichier doit être une image (JPG, PNG, GIF ou WebP)');
    setPhotoBusy(true);
    try {
      const data = await authService.uploadAvatar(await compressImage(file, { maxSize: 512 }));
      updateUser(data.user);
      toast.success('Photo de profil mise à jour');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const removePhoto = async () => {
    setPhotoBusy(true);
    try {
      const data = await authService.deleteAvatar();
      updateUser(data.user);
      toast.success('Photo supprimée');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.nom.trim()) found.nom = 'Le nom est obligatoire';
    if (!form.prenom.trim()) found.prenom = 'Le prénom est obligatoire';
    if (!form.email.trim()) found.email = "L'adresse e-mail est obligatoire";
    else if (!isEmail(form.email)) found.email = "Format d'adresse e-mail invalide";
    if (Object.keys(found).length) return setErrors(found);

    setSaving(true);
    try {
      const data = await authService.updateProfile(form);
      updateUser(data.user);
      toast.success('Profil mis à jour');
    } catch (error) {
      if (error.field) setErrors({ [error.field]: error.message });
      else setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-xl bg-gray-50 p-4 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-4 text-center dark:bg-slate-950 sm:flex-row sm:text-left">
        <button
          type="button"
          disabled={photoBusy}
          onClick={() => fileRef.current?.click()}
          aria-label="Changer la photo de profil"
          title="Changer la photo"
          className="group relative flex-shrink-0 cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 disabled:cursor-wait"
        >
          <Avatar src={user?.photo} name={fullName} className="h-24 w-24" textClassName="text-3xl" />
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <CameraIcon className="h-7 w-7" />
          </span>
        </button>
        <div>
          <h2 className="text-lg font-semibold">Photo de profil</h2>
          <p className="text-sm text-gray-500">JPG, PNG, GIF ou WebP. Elle est automatiquement redimensionnée.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-3 sm:justify-start">
            <button
              type="button"
              disabled={photoBusy}
              onClick={() => fileRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-theme-500 px-3 py-1.5 text-sm font-medium text-theme-600 transition hover:bg-theme-50 disabled:opacity-60 dark:text-theme-300 dark:hover:bg-slate-800"
            >
              <ArrowUpTrayIcon className="h-4 w-4" />
              {photoBusy ? 'Envoi…' : 'Changer la photo'}
            </button>
            {user?.photo && (
              <button type="button" disabled={photoBusy} onClick={removePhoto} className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 dark:hover:bg-red-500/10">
                Supprimer
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handlePhoto} className="hidden" />
          </div>
        </div>
      </div>

      <FormAlert>{formError}</FormAlert>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Nom" name="nom" icon={UserIcon} value={form.nom} onChange={handleChange} error={errors.nom} required />
        <TextField label="Prénom" name="prenom" icon={UserIcon} value={form.prenom} onChange={handleChange} error={errors.prenom} required />
        <TextField label="Adresse e-mail" name="email" type="email" icon={EnvelopeIcon} value={form.email} onChange={handleChange} error={errors.email} required />
        <TextField label="Téléphone" name="telephone" type="tel" icon={PhoneIcon} placeholder="Numéro de téléphone" value={form.telephone} onChange={handleChange} error={errors.telephone} />
        <TextField label="Membre depuis" icon={CalendarIcon} value={formatDate(user?.createdAt)} readOnly disabled wrapperClassName="sm:col-span-2" />
      </div>

      <div className="flex justify-end">
        <SaveButton loading={saving}>Sauvegarder les modifications</SaveButton>
      </div>
    </form>
  );
};

const SecurityTab = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.currentPassword) found.currentPassword = 'Saisissez votre mot de passe actuel';
    if (!form.newPassword) found.newPassword = 'Saisissez un nouveau mot de passe';
    else if (!isStrongPassword(form.newPassword)) found.newPassword = PASSWORD_HINT;
    if (!form.confirmPassword) found.confirmPassword = 'Confirmez le nouveau mot de passe';
    else if (form.confirmPassword !== form.newPassword) found.confirmPassword = 'Les mots de passe ne correspondent pas';
    if (Object.keys(found).length) return setErrors(found);

    setSaving(true);
    try {
      const data = await authService.changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      updateUser(data.user);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Mot de passe modifié avec succès');
    } catch (error) {
      if (error.field) setErrors({ [error.field]: error.message });
      else setFormError(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-semibold">Changer le mot de passe</h2>
        <FormAlert>{formError}</FormAlert>
        <PasswordField label="Mot de passe actuel" name="currentPassword" icon={KeyIcon} autoComplete="current-password" placeholder="Entrez votre mot de passe actuel" value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} required />
        <div>
          <PasswordField label="Nouveau mot de passe" name="newPassword" icon={KeyIcon} autoComplete="new-password" placeholder="Entrez votre nouveau mot de passe" hint={PASSWORD_HINT} value={form.newPassword} onChange={handleChange} error={errors.newPassword} required />
          <PasswordStrength value={form.newPassword} rules={PASSWORD_RULES} />
        </div>
        <PasswordField label="Confirmer le nouveau mot de passe" name="confirmPassword" icon={KeyIcon} autoComplete="new-password" placeholder="Confirmez votre nouveau mot de passe" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} required />
        <div className="flex justify-end">
          <SaveButton loading={saving}>Changer le mot de passe</SaveButton>
        </div>
      </form>

      <section className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-slate-900 sm:p-6">
        <h2 className="text-lg font-semibold">Informations de sécurité</h2>
        <div className="flex items-center gap-3 rounded-lg bg-green-100 p-4 text-green-800">
          <ShieldCheckIcon className="h-8 w-8 flex-shrink-0" />
          <div>
            <p className="font-semibold">Compte sécurisé</p>
            <p className="text-sm">Votre mot de passe est chiffré et ne peut être lu par personne, pas même par nous.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-lg bg-white p-4 dark:bg-slate-950">
            <ClockIcon className="h-6 w-6 text-theme-600 dark:text-theme-400" />
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Dernière connexion</p>
              <p className="text-sm font-medium">{formatDateTime(user?.lastLoginAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-white p-4 dark:bg-slate-950">
            <KeyIcon className="h-6 w-6 text-theme-600 dark:text-theme-400" />
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Mot de passe modifié le</p>
              <p className="text-sm font-medium">{formatDateTime(user?.passwordChangedAt)}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const Profil = () => {
  const [tab, setTab] = useState('infos');
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Mon Profil</h1>
      <p className="mb-6 text-gray-600">Gérez vos informations personnelles et paramètres de sécurité</p>

      <div role="tablist" aria-label="Sections du profil" className="no-scrollbar mb-6 flex gap-2 overflow-x-auto overflow-y-hidden border-b border-gray-200 dark:border-slate-700">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
            className={`relative flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-md px-4 py-3 text-sm font-medium transition-colors ${tab === id ? 'text-theme-600 dark:text-theme-400' : 'text-gray-600 hover:bg-theme-50 hover:text-theme-700 dark:text-gray-300 dark:hover:bg-slate-800 dark:hover:text-white'}`}
          >
            <Icon className="h-5 w-5" />
            {label}
            {tab === id && <motion.span layoutId="profil-tab" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-theme-600" />}
          </button>
        ))}
      </div>

      <motion.div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        {tab === 'infos' ? <InfosTab /> : <SecurityTab />}
      </motion.div>
    </div>
  );
};

export default Profil;
