// src/components/open/ForgotPasswordPage.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EnvelopeIcon } from '@heroicons/react/24/outline';
import { MailCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import AuthLayout from './AuthLayout';
import { FormAlert, TextField } from '../common/FormField';
import { authService } from '../../services/api';
import { isEmail } from '../../utils/format';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!email.trim()) return setError("L'adresse e-mail est obligatoire");
    if (!isEmail(email)) return setError("Format d'adresse e-mail invalide");

    setLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      if (err.field === 'email') setError(err.message);
      else setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      variant="forgot"
      title={sentTo ? 'Vérifiez votre boîte mail' : 'Mot de passe oublié'}
      subtitle={sentTo ? undefined : 'Saisissez votre adresse e-mail : nous vous enverrons un lien pour choisir un nouveau mot de passe.'}
      footer={
        <Link to="/login" className="font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">
          ← Retour à la connexion
        </Link>
      }
    >
      {sentTo ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
            <MailCheck className="h-10 w-10" />
          </div>
          <p className="text-gray-700">
            Si un compte correspond à <strong>{sentTo}</strong>, un e-mail contenant le lien de réinitialisation vient d'être envoyé. Il est valable <strong>30 minutes</strong>.
          </p>
          <p className="text-sm text-gray-500">Rien reçu ? Vérifiez vos courriers indésirables ou patientez une minute avant de réessayer.</p>
          <button type="button" onClick={() => setSentTo(null)} className="text-sm font-semibold text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">
            Utiliser une autre adresse
          </button>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <FormAlert>{formError}</FormAlert>
          <TextField
            label="Adresse e-mail"
            type="email"
            name="email"
            autoComplete="email"
            icon={EnvelopeIcon}
            placeholder="vous@exemple.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
            error={error}
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-theme-600 px-4 py-3 font-semibold text-white shadow-lg shadow-theme-600/30 transition hover:bg-theme-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {loading ? 'Envoi en cours…' : 'Envoyer le lien'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
