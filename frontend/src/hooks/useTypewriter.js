// src/hooks/useTypewriter.js
// Effet « machine à écrire » : tape, marque une pause, efface, passe au texte suivant.
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export function useTypewriter(
  texts,
  { typeSpeed = 85, deleteSpeed = 40, pause = 1800, startDelay = 300, loop = true } = {}
) {
  const reduced = useReducedMotion();
  const list = Array.isArray(texts) ? texts : [texts];
  const key = list.join('\u0001');
  const [state, setState] = useState({ index: 0, count: 0, deleting: false });

  useEffect(() => {
    if (reduced) return undefined;
    const current = list[state.index % list.length];
    let delay;
    let next;

    if (!state.deleting && state.count < current.length) {
      delay = state.count === 0 && state.index === 0 ? startDelay : typeSpeed;
      next = { ...state, count: state.count + 1 };
    } else if (!state.deleting) {
      if (!loop && state.index === list.length - 1) return undefined;
      delay = pause;
      next = { ...state, deleting: true };
    } else if (state.count > 0) {
      delay = deleteSpeed;
      next = { ...state, count: state.count - 1 };
    } else {
      delay = 350;
      next = { index: (state.index + 1) % list.length, count: 0, deleting: false };
    }

    const timer = setTimeout(() => setState(next), delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, key, reduced, typeSpeed, deleteSpeed, pause, startDelay, loop]);

  if (reduced) return { text: list[0], typing: false };
  const current = list[state.index % list.length];
  return { text: current.slice(0, state.count), typing: !state.deleting && state.count < current.length };
}
