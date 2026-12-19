// src/components/open/RegisterPage.jsx
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EnvelopeIcon, LockClosedIcon, UserIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import AuthLayout from './AuthLayout';
import { FormAlert, PasswordField, PasswordStrength, TextField } from '../common/FormField';
import { authService } from '../../services/api';
import { isEmail, isStrongPassword, PASSWORD_HINT, PASSWORD_RULES } from '../../utils/format';

const ORDER = ['nom', 'prenom', 'email', 'password', 'confirmPassword'];

const RegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const refs = useRef({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (formError) setFormError('');
  };

  const fail = (nextErrors, message = '') => {
    setErrors(nextErrors);
    setFormError(message);
    setShakeKey((k) => k + 1);
    const first = ORDER.find((name) => nextErrors[name]);
    if (first) refs.current[first]?.focus();
  };

  const validate = () => {
    const e = {};
    if (!form.nom.trim()) e.nom = 'Le nom est obligatoire';
    if (!form.prenom.trim()) e.prenom = 'Le prénom est obligatoire';
    if (!form.email.trim()) e.email = "L'adresse e-mail est obligatoire";
    else if (!isEmail(form.email)) e.email = "Format d'adresse e-mail invalide";
    if (!form.password) e.password = 'Le mot de passe est obligatoire';
    else if (!isStrongPassword(form.password)) e.password = PASSWORD_HINT;
    if (!form.confirmPassword) e.confirmPassword = 'Confirmez votre mot de passe';
    else if (form.confirmPassword !== form.password) e.confirmPassword = 'Les mots de passe ne correspondent pas';
    return e;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate();
    if (Object.keys(found).length) return fail(found, 'Veuillez corriger les champs en rouge.');

    setLoading(true);
    try {
      await authService.register({
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Compte créé avec succès. Vous pouvez maintenant vous connecter.');
      navigate('/login', { replace: true });
    } catch (error) {
      if (error.field && ORDER.includes(error.field)) fail({ [error.field]: error.message });
      else fail({}, error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (name, extra) => ({
    ref: (el) => (refs.current[name] = el),
    name,
    value: form[name],
    onChange: handleChange,
    error: errors[name],
    required: true,
    ...extra,
  });

  return (
    <AuthLayout
      variant="register"
      title="Créer un compte"
      subtitle="Rejoignez Contrôle présence en quelques secondes."
      footer={
        <>
          Vous avez déjà un compte ?{' '}
          <Link to="/login" className="font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">
            Se connecter
          </Link>
        </>
      }
    >
      <form key={shakeKey} onSubmit={handleSubmit} noValidate className={`space-y-4 ${shakeKey ? 'animate-shake' : ''}`}>
        <FormAlert>{formError}</FormAlert>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Nom" icon={UserIcon} autoComplete="family-name" placeholder="Rakoto" {...field('nom')} />
          <TextField label="Prénom" icon={UserIcon} autoComplete="given-name" placeholder="Jean" {...field('prenom')} />
        </div>
        <TextField label="Adresse e-mail" type="email" icon={EnvelopeIcon} autoComplete="email" placeholder="vous@exemple.com" {...field('email')} />
        <div>
          <PasswordField label="Mot de passe" icon={LockClosedIcon} autoComplete="new-password" placeholder="Choisissez un mot de passe" hint={PASSWORD_HINT} {...field('password')} />
          <PasswordStrength value={form.password} rules={PASSWORD_RULES} />
        </div>
        <PasswordField label="Confirmer le mot de passe" icon={LockClosedIcon} autoComplete="new-password" placeholder="Répétez le mot de passe" {...field('confirmPassword')} />
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-theme-600 px-4 py-3 font-semibold text-white shadow-lg shadow-theme-600/30 transition hover:bg-theme-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {loading ? 'Création du compte…' : "S'inscrire"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
