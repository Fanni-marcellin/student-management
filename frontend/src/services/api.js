// src/services/api.js
// Client HTTP du frontend. AUCUNE URL de serveur ici : les appels `/api/...` sont relayés
//   • en développement par le proxy de `vite.config.js`,
//   • en production par les « rewrites » de `vercel.json`.
import axios from 'axios';

// Optionnel : n'utilisez VITE_API_URL que si vous appelez directement le backend (sans proxy/rewrite).
export const API_ORIGIN = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const api = axios.create({ baseURL: `${API_ORIGIN}/api`, timeout: 30000 });

/** Transforme un chemin renvoyé par l'API (ex. `/api/images/<id>`) en URL utilisable dans <img>. */
export const assetUrl = (path) => {
  if (!path) return null;
  return /^(https?:|data:|blob:)/.test(path) ? path : `${API_ORIGIN}${path}`;
};

// ───────────────────────── Session (jeton + utilisateur) ─────────────────────────
// « Se souvenir de moi » → localStorage ; sinon sessionStorage (fermeture de l'onglet = déconnexion).
const KEYS = { token: 'token', user: 'user' };
const stores = () => [localStorage, sessionStorage];

export const session = {
  getToken() {
    try {
      return sessionStorage.getItem(KEYS.token) || localStorage.getItem(KEYS.token);
    } catch {
      return null;
    }
  },
  getUser() {
    try {
      const raw = sessionStorage.getItem(KEYS.user) || localStorage.getItem(KEYS.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  save({ token, user }, remember = true) {
    session.clear();
    const store = remember ? localStorage : sessionStorage;
    store.setItem(KEYS.token, token);
    store.setItem(KEYS.user, JSON.stringify(user));
  },
  saveUser(user) {
    const store = localStorage.getItem(KEYS.token) ? localStorage : sessionStorage;
    store.setItem(KEYS.user, JSON.stringify(user));
  },
  clear() {
    try {
      stores().forEach((s) => {
        s.removeItem(KEYS.token);
        s.removeItem(KEYS.user);
      });
    } catch {
      /* stockage indisponible */
    }
  },
};

api.interceptors.request.use((config) => {
  const token = session.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Après toute modification (POST/PUT/DELETE) des présences, absences ou retards, on prévient la barre de
// navigation pour que la cloche se mette à jour immédiatement (sans recharger la page).
const STATS_URLS = /\/(presences|absences|retards|etudiants)(\/|$|\?)/;
api.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || 'get').toLowerCase();
    if (method !== 'get' && STATS_URLS.test(response.config?.url || '')) {
      window.dispatchEvent(new CustomEvent('stats:changed'));
    }
    return response;
  },
  (error) => Promise.reject(error)
);
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthForm = /\/auth\/(login|register|forgot-password|reset-password)/.test(url);
    // Jeton expiré ou invalide : on ferme la session (AuthContext écoute cet événement).
    if (error.response?.status === 401 && session.getToken() && !isAuthForm) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

/** Normalise une erreur axios : { message, field, status, network } */
export const parseApiError = (error, fallback = 'Une erreur est survenue') => {
  if (error?.response) {
    const { data, status } = error.response;
    return { message: data?.message || fallback, field: data?.field || null, status, network: false };
  }
  if (error?.request || error?.code === 'ERR_NETWORK' || error?.code === 'ECONNABORTED') {
    return {
      message: 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.',
      field: null,
      status: 0,
      network: true,
    };
  }
  return { message: error?.message || fallback, field: null, status: 0, network: false };
};

// ───────────────────────── Utilitaire FormData (photos) ─────────────────────────
const toFormData = (data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (key === 'photo' && !(value instanceof Blob)) return; // seul un vrai fichier est envoyé
    formData.append(key, value);
  });
  return formData;
};

// ───────────────────────── Étudiants ─────────────────────────
export const getEtudiants = () => api.get('/etudiants');
export const getEtudiantById = (id) => api.get(`/etudiants/${id}`);
export const createEtudiant = (data) => api.post('/etudiants', toFormData(data));
export const updateEtudiant = (id, data) => api.put(`/etudiants/${id}`, toFormData(data));
export const deleteEtudiant = (id) => api.delete(`/etudiants/${id}`);

// ───────────────────────── Présences ─────────────────────────
export const getPresences = () => api.get('/presences');
export const getPresencesByNiveau = (niveau) => api.get(`/presences/niveau/${niveau}`);
export const getPresenceById = (id) => api.get(`/presences/${id}`);
export const createPresenceForStudent = (data) => api.post('/presences', data);
export const updatePresence = (id, data) => api.put(`/presences/${id}`, data);
export const deletePresence = (id) => api.delete(`/presences/${id}`);
export const getPresenceStats = () => api.get('/presences/stats');
export const updateHeureEntree = (data) => api.post('/presences/heures-entree/update', data);
export const getHeureEntree = () => api.get('/presences/heures-entree/all');

// ───────────────────────── Retards ─────────────────────────
export const getRetards = () => api.get('/retards');
export const getRetardsByNiveau = (niveau) => api.get(`/retards/niveau/${niveau}`);
export const getRetardById = (id) => api.get(`/retards/${id}`);
export const createRetard = (data) => api.post('/retards', data);
export const updateRetard = (id, data) => api.put(`/retards/${id}`, data);
export const deleteRetard = (id) => api.delete(`/retards/${id}`);
export const getRetardStats = () => api.get('/retards/stats');

// ───────────────────────── Enseignants ─────────────────────────
export const getEnseignants = () => api.get('/enseignants');
export const getEnseignantById = (id) => api.get(`/enseignants/${id}`);
export const createEnseignant = (data) => api.post('/enseignants', toFormData(data));
export const updateEnseignant = (id, data) => api.put(`/enseignants/${id}`, toFormData(data));
export const deleteEnseignant = (id) => api.delete(`/enseignants/${id}`);

// ───────────────────────── Cahiers de texte ─────────────────────────
export const getCahiersTexte = () => api.get('/cahiers-texte');
export const getCahierTexteById = (id) => api.get(`/cahiers-texte/${id}`);
export const createCahierTexte = (data) => api.post('/cahiers-texte', data);
export const updateCahierTexte = (id, data) => api.put(`/cahiers-texte/${id}`, data);
export const deleteCahierTexte = (id) => api.delete(`/cahiers-texte/${id}`);
export const getCahiersTexteByNiveau = (niveau) => api.get(`/cahiers-texte/niveau/${niveau}`);

// ───────────────────────── Absences ─────────────────────────
export const getAbsences = () => api.get('/absences');
export const getAbsencesByNiveau = (niveau) => api.get(`/absences/niveau/${niveau}`);
export const getAbsenceById = (id) => api.get(`/absences/${id}`);
export const createAbsence = (data) => api.post('/absences', data);
export const deleteAbsence = (id) => api.delete(`/absences/${id}`);
export const getAbsenceStats = () => api.get('/absences/stats');

// ───────────────────────── Authentification & profil ─────────────────────────
// Les méthodes rejettent avec l'objet normalisé de `parseApiError`.
const call = async (promise, fallback) => {
  try {
    return (await promise).data;
  } catch (error) {
    throw parseApiError(error, fallback);
  }
};

export const authService = {
  login: (credentials) => call(api.post('/auth/login', credentials), 'Connexion impossible'),
  register: (userData) => call(api.post('/auth/register', userData), "Inscription impossible"),
  forgotPassword: (email) => call(api.post('/auth/forgot-password', { email }), "Envoi impossible"),
  verifyResetToken: (token) => call(api.get(`/auth/reset-password/${encodeURIComponent(token)}`)),
  resetPassword: (token, password) => call(api.post('/auth/reset-password', { token, password }), 'Réinitialisation impossible'),
  me: () => call(api.get('/auth/me')),
  updateProfile: (data) => call(api.put('/auth/profile', data), 'Mise à jour impossible'),
  changePassword: (data) => call(api.put('/auth/password', data), 'Changement impossible'),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return call(api.put('/auth/avatar', formData), "Impossible d'envoyer la photo");
  },
  deleteAvatar: () => call(api.delete('/auth/avatar'), 'Suppression impossible'),
};

export default api;

// ── Vérification en direct (champ déjà utilisé ?) ──
export const checkEtudiantExists = async ({ field, value, excludeId }) =>
  (await api.get('/etudiants/exists', { params: { field, value, excludeId } })).data.exists;
export const checkEnseignantExists = async ({ field, value, excludeId }) =>
  (await api.get('/enseignants/exists', { params: { field, value, excludeId } })).data.exists;
