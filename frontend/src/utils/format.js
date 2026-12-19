// src/utils/format.js
export const formatDate = (value, options = { day: 'numeric', month: 'long', year: 'numeric' }) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('fr-FR', options);
};

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

export const initialsOf = (...parts) =>
  parts
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Règle partagée avec le backend : 8 caractères, une majuscule, une minuscule, un chiffre. */
export const PASSWORD_RULES = [
  { id: 'len', label: '8 caractères minimum', test: (v) => v.length >= 8 },
  { id: 'upper', label: 'Une majuscule', test: (v) => /[A-Z]/.test(v) },
  { id: 'lower', label: 'Une minuscule', test: (v) => /[a-z]/.test(v) },
  { id: 'digit', label: 'Un chiffre', test: (v) => /\d/.test(v) },
];
export const PASSWORD_HINT = 'Minimum 8 caractères avec au moins une majuscule, une minuscule et un chiffre';
export const isStrongPassword = (v) => PASSWORD_RULES.every((rule) => rule.test(v));
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
