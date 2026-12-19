// Vérifie en direct (après 450 ms sans frappe) qu'une valeur n'est pas déjà utilisée.
// const numero = useUniqueField({ value: form.numeroInscription, check: (v) => checkEtudiantExists({ field: 'numeroInscription', value: v, excludeId }), message: "Ce numéro d'inscription est déjà utilisé" });
// numero.error → texte à afficher sous le champ (ou '') ; numero.checking → vérification en cours
import { useEffect, useState } from 'react';

export function useUniqueField({ value, check, message, enabled = true, delay = 450 }) {
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const v = (value ?? '').toString().trim();
    if (!enabled || !v) {
      setError('');
      setChecking(false);
      return undefined;
    }
    let cancelled = false;
    setChecking(true);
    const timer = setTimeout(async () => {
      try {
        const exists = await check(v);
        if (!cancelled) setError(exists ? message : '');
      } catch {
        if (!cancelled) setError('');
      } finally {
        if (!cancelled) setChecking(false);
      }
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, enabled]);

  return { error, checking };
}
