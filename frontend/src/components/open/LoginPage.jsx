// src/components/open/LoginPage.jsx
import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import AuthLayout from './AuthLayout';
import { FormAlert, PasswordField, TextField } from '../common/FormField';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { isEmail } from '../../utils/format';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    // L'erreur disparaît dès que l'utilisateur corrige le champ
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (formError) setFormError('');
  };

  const fail = (nextErrors, message = '') => {
    setErrors(nextErrors);
    setFormError(message);
    setShakeKey((k) => k + 1);
    (nextErrors.email ? emailRef : passwordRef).current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = "L'adresse e-mail est obligatoire";
    else if (!isEmail(form.email)) nextErrors.email = "Format d'adresse e-mail invalide";
    if (!form.password) nextErrors.password = 'Le mot de passe est obligatoire';
    if (Object.keys(nextErrors).length) return fail(nextErrors, 'Veuillez corriger les champs en rouge.');

    setLoading(true);
    try {
      const data = await authService.login({ email: form.email.trim(), password: form.password, remember: form.remember });
      login(data, form.remember);
      toast.success(`Bienvenue ${data.user.prenom} !`);
      navigate(from, { replace: true });
    } catch (error) {
      // `field` est fourni par le serveur : email inconnu → champ e-mail, mauvais mot de passe → champ mot de passe
      if (error.field === 'email' || error.field === 'password') fail({ [error.field]: error.message });
      else fail({}, error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      variant="login"
      title="Connexion"
      subtitle="Heureux de vous revoir ! Connectez-vous à votre espace."
      footer={
        <>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">
            Créer un compte
          </Link>
        </>
      }
    >
      <form key={shakeKey} onSubmit={handleSubmit} noValidate className={`space-y-5 ${shakeKey ? 'animate-shake' : ''}`}>
        <FormAlert>{formError}</FormAlert>
        <TextField
          ref={emailRef}
          label="Adresse e-mail"
          name="email"
          type="email"
          autoComplete="email"
          icon={EnvelopeIcon}
          placeholder="vous@exemple.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          required
        />
        <PasswordField
          ref={passwordRef}
          label="Mot de passe"
          name="password"
          autoComplete="current-password"
          icon={LockClosedIcon}
          placeholder="Votre mot de passe"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-gray-700">
            <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 accent-theme-600" />
            Se souvenir de moi
          </label>
          <Link to="/forgot-password" className="font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">
            Mot de passe oublié ?
          </Link>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-theme-600 px-4 py-3 font-semibold text-white shadow-lg shadow-theme-600/30 transition hover:bg-theme-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {loading ? 'Connexion en cours…' : 'Se connecter'}
        </button>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
