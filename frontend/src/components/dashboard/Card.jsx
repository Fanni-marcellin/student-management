// src/components/dashboard/Card.jsx — carte de statistique : icône duotone plate (sans pastille) + libellé + chiffre animé.
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

// Palette par groupe : 1 = bleu + ambre, 2 = ciel + marine
const PALETTES = {
  1: { primary: '#2563eb', accent: '#f59e0b' },
  2: { primary: '#38bdf8', accent: '#1e3a8a' },
};

/** Compte de 0 jusqu'à `value` (easing sortant). */
const useCountUp = (value, duration = 900) => {
  const reduced = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (reduced || target === 0) {
      setN(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setN(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, reduced]);
  return n;
};

const Card = ({ icon: Icon, title, data, group = 1 }) => {
  const { primary, accent } = PALETTES[group] || PALETTES[1];
  const count = useCountUp(data);
  return (
    <div className="flex h-24 items-center gap-4 rounded-xl bg-slate-100 p-4 shadow-sm dark:bg-slate-900">
      <Icon primary={primary} accent={accent} className="h-14 w-14 flex-shrink-0" />
      <div className="min-w-0">
        <p className="text-[15px] font-semibold leading-tight text-slate-700 dark:text-slate-300">{title}</p>
        <p className="text-4xl font-extrabold leading-tight tabular-nums text-slate-900 dark:text-white">{count}</p>
      </div>
    </div>
  );
};
export default Card;
