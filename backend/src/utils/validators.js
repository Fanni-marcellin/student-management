export const isObjectId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

export const isEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** 8 caractères minimum, au moins une majuscule, une minuscule et un chiffre. */
export const PASSWORD_MESSAGE =
  'Minimum 8 caractères avec au moins une majuscule, une minuscule et un chiffre';

export const isStrongPassword = (value) =>
  typeof value === 'string' &&
  value.length >= 8 &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /\d/.test(value);

export const normalizeEmail = (value) => String(value || '').trim().toLowerCase();
