// src/context/AuthContext.jsx
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService, session } from '../services/api';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => (session.getToken() ? session.getUser() : null));
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!session.getToken());

  const logout = useCallback(() => {
    session.clear();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  /** @param {{token: string, user: object}} data  @param {boolean} remember */
  const login = useCallback((data, remember = true) => {
    if (!data?.token || !data?.user) {
      console.error('Réponse de connexion invalide');
      return;
    }
    session.save(data, remember);
    setUser(data.user);
    setIsAuthenticated(true);
  }, []);

  const updateUser = useCallback((nextUser) => {
    session.saveUser(nextUser);
    setUser(nextUser);
  }, []);

  // Session expirée (401) signalée par l'intercepteur axios
  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  // Rafraîchit les informations du compte (photo, nom…) au chargement
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    authService
      .me()
      .then((data) => !cancelled && data?.user && updateUser(data.user))
      .catch(() => {}); // un 401 est géré par l'intercepteur
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, updateUser]);

  const value = useMemo(
    () => ({ user, isAuthenticated, login, logout, updateUser }),
    [user, isAuthenticated, login, logout, updateUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth doit être utilisé dans un <AuthProvider>');
  return context;
};
