// src/components/open/ResetPasswordPage.jsx — page ouverte depuis le lien reçu par e-mail
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import AuthLayout from './AuthLayout';
import { FormAlert, PasswordField, PasswordStrength } from '../common/FormField';
import { authService } from '../../services/api';
import { isStrongPassword, PASSWORD_HINT, PASSWORD_RULES } from '../../utils/format';

const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [state, setState] = useState(token ? 'checking' : 'invalid'); // checking | valid | invalid
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    authService
      .verifyResetToken(token)
      .then((res) => setState(res.valid ? 'valid' : 'invalid'))
      .catch(() => setState('valid')); // en cas de souci réseau, le serveur revérifiera à l'envoi
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.password) found.password = 'Le mot de passe est obligatoire';
    else if (!isStrongPassword(form.password)) found.password = PASSWORD_HINT;
    if (!form.confirmPassword) found.confirmPassword = 'Confirmez votre mot de passe';
    else if (form.confirmPassword !== form.password) found.confirmPassword = 'Les mots de passe ne correspondent pas';
    if (Object.keys(found).length) return setErrors(found);

    setLoading(true);
    try {
      await authService.resetPassword(token, form.password);
      toast.success('Mot de passe modifié. Connectez-vous avec le nouveau.');
      navigate('/login', { replace: true });
    } catch (error) {
      if (error.field === 'token') setState('invalid');
      else if (error.field === 'password') setErrors({ password: error.message });
      else setFormError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (state === 'invalid') {
    return (
      <AuthLayout variant="reset" title="Lien invalide ou expiré" subtitle="Ce lien de réinitialisation n'est plus valable. Demandez-en un nouveau.">
        <Link to="/forgot-password" className="block w-full rounded-md bg-theme-600 px-4 py-3 text-center font-semibold text-white shadow-lg shadow-theme-600/30 hover:bg-theme-700">
          Demander un nouveau lien
        </Link>
        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">← Retour à la connexion</Link>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout variant="reset" title="Nouveau mot de passe" subtitle="Choisissez un mot de passe solide que vous n'utilisez nulle part ailleurs.">
      {state === 'checking' ? (
        <div className="flex justify-center py-10" role="status" aria-label="Vérification du lien">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-theme-200 border-t-theme-600" />
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <FormAlert>{formError}</FormAlert>
          <div>
            <PasswordField label="Nouveau mot de passe" name="password" icon={LockClosedIcon} autoComplete="new-password" placeholder="Nouveau mot de passe" hint={PASSWORD_HINT} value={form.password} onChange={handleChange} error={errors.password} required />
            <PasswordStrength value={form.password} rules={PASSWORD_RULES} />
          </div>
          <PasswordField label="Confirmer le mot de passe" name="confirmPassword" icon={LockClosedIcon} autoComplete="new-password" placeholder="Répétez le mot de passe" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} required />
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-theme-600 px-4 py-3 font-semibold text-white shadow-lg shadow-theme-600/30 transition hover:bg-theme-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {loading ? 'Enregistrement…' : 'Réinitialiser le mot de passe'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPasswordPage;
