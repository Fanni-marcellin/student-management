// src/components/common/FormField.jsx
// Champs de formulaire avec état d'erreur rouge (bordure, icône, message) accessible.
import { forwardRef, useId, useState } from 'react';
import { ExclamationCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

const base =
  'block w-full rounded-md border bg-white px-3 py-2.5 text-gray-900 placeholder-gray-400 shadow-sm outline-none transition-colors duration-200 ' +
  'dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500 disabled:cursor-not-allowed disabled:opacity-60';
const normal =
  'border-gray-300 hover:border-gray-400 focus:border-theme-500 focus:ring-2 focus:ring-theme-500/25 dark:border-slate-600 dark:hover:border-slate-500';
const invalid =
  'border-red-500 bg-red-50/60 focus:border-red-500 focus:ring-2 focus:ring-red-500/25 dark:border-red-500 dark:bg-red-950/30';

export const FieldError = ({ id, children }) =>
  children ? (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-red-600 dark:text-red-400">
      <ExclamationCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  ) : null;

export const TextField = forwardRef(function TextField(
  { label, error, hint, icon: Icon, className = '', wrapperClassName = '', ...props },
  ref
) {
  const uid = useId();
  const id = props.id || uid;
  const errorId = `${id}-error`;
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-800">
          {label}
          {props.required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className={`pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 ${error ? 'text-red-500' : 'text-gray-400'}`}
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`${base} ${error ? invalid : normal} ${Icon ? 'pl-10' : ''} ${error ? 'pr-10' : ''} ${className}`}
          {...props}
        />
        {error && (
          <ExclamationCircleIcon
            className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-red-500"
            aria-hidden="true"
          />
        )}
      </div>
      <FieldError id={errorId}>{error}</FieldError>
      {!error && hint && <p className="mt-1.5 text-sm text-gray-500">{hint}</p>}
    </div>
  );
});

export const PasswordField = forwardRef(function PasswordField(
  { label, error, hint, icon: Icon, className = '', wrapperClassName = '', ...props },
  ref
) {
  const uid = useId();
  const id = props.id || uid;
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-800">
          {label}
          {props.required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className={`pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 ${error ? 'text-red-500' : 'text-gray-400'}`}
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`${base} ${error ? invalid : normal} ${Icon ? 'pl-10' : ''} pr-11 ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          aria-pressed={visible}
          className={`absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 ${error ? 'text-red-500' : 'text-gray-500'}`}
        >
          {visible ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
        </button>
      </div>
      <FieldError id={errorId}>{error}</FieldError>
      {!error && hint && <p className="mt-1.5 text-sm text-gray-500">{hint}</p>}
    </div>
  );
});

/** Bandeau d'erreur général (au-dessus du formulaire). */
export const FormAlert = ({ children, tone = 'error' }) =>
  children ? (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${
        tone === 'error'
          ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
          : 'border-green-300 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-300'
      }`}
    >
      <ExclamationCircleIcon className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  ) : null;

/** Barre de force + liste de règles du mot de passe. */
export const PasswordStrength = ({ value, rules }) => {
  if (!value) return null;
  const passed = rules.filter((r) => r.test(value)).length;
  const levels = [
    { label: 'Très faible', color: 'bg-red-500' },
    { label: 'Faible', color: 'bg-orange-500' },
    { label: 'Moyen', color: 'bg-yellow-500' },
    { label: 'Bon', color: 'bg-lime-500' },
    { label: 'Excellent', color: 'bg-green-500' },
  ];
  const level = levels[passed];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {rules.map((rule, i) => (
          <span
            key={rule.id}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < passed ? level.color : 'bg-gray-200 dark:bg-slate-700'}`}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-gray-500">
        Sécurité : <span className="font-semibold">{level.label}</span>
      </p>
    </div>
  );
};
