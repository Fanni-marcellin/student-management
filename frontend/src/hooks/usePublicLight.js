// Les pages publiques (accueil, connexion…) gardent une apparence FIXE : toujours en mode clair,
// quel que soit le mode choisi dans l'application. Le mode est restauré en quittant la page.
import { useEffect } from 'react';

export function usePublicLight() {
  useEffect(() => {
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
    return () => {
      if (wasDark) {
        root.classList.add('dark');
        root.style.colorScheme = 'dark';
      }
    };
  }, []);
}
