// src/components/common/OperationProvider.jsx
// Animation « opération en cours » pour toute création / modification / suppression :
//   1) des carrés bleus arrivent de la gauche et de la droite et s'empilent  →  « Traitement en cours… »
//   2) une coche animée                                                      →  « … effectuée avec succès »
// Usage :  const { run } = useOperation();
//          await run('create', () => createEtudiant(data), { entity: "l'étudiant" });
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckIcon } from '@heroicons/react/24/solid';

const OperationContext = createContext(null);
export const useOperation = () => {
  const ctx = useContext(OperationContext);
  if (!ctx) throw new Error('useOperation doit être utilisé dans <OperationProvider>');
  return ctx;
};

const TEXTS = {
  create: { doing: 'Création en cours…', done: 'Création effectuée avec succès' },
  update: { doing: 'Modification en cours…', done: 'Modification effectuée avec succès' },
  delete: { doing: 'Suppression en cours…', done: 'Suppression effectuée avec succès' },
};

const MIN_PROCESSING_MS = 1100; // le temps de voir l'animation, même si le serveur répond vite
const SUCCESS_MS = 1300;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Six dalles isométriques : elles arrivent alternativement de la gauche et de la droite et s'empilent. */
const SLAB_COLORS = [
  ['#1e40af', '#2563eb'],
  ['#1d4ed8', '#3b82f6'],
  ['#2563eb', '#60a5fa'],
  ['#3b82f6', '#7dd3fc'],
  ['#38bdf8', '#93c5fd'],
  ['#60a5fa', '#bfdbfe'],
];
export const StackingSquares = ({ className = 'h-28 w-28' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    {SLAB_COLORS.map(([side, top], i) => {
      const y = 70 - i * 10; // la dalle 0 est en bas
      const from = i % 2 === 0 ? -70 : 70;
      return (
        <motion.g
          key={i}
          initial={{ x: from, opacity: 0 }}
          animate={{ x: [from, 0, 0, from], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 3, delay: i * 0.22, repeat: Infinity, times: [0, 0.3, 0.8, 1], ease: 'easeInOut' }}
        >
          <polygon points={`50,${y + 14} 90,${y + 4} 90,${y + 10} 50,${y + 20}`} fill={side} />
          <polygon points={`50,${y + 14} 10,${y + 4} 10,${y + 10} 50,${y + 20}`} fill={side} opacity="0.8" />
          <polygon points={`50,${y - 6} 90,${y + 4} 50,${y + 14} 10,${y + 4}`} fill={top} />
        </motion.g>
      );
    })}
  </svg>
);

const OperationModal = ({ state }) => (
  <AnimatePresence>
    {state && (
      <motion.div
        key="overlay"
        className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-600/75 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="alertdialog"
        aria-live="assertive"
        aria-label={state.phase === 'success' ? TEXTS[state.kind].done : TEXTS[state.kind].doing}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="flex w-full max-w-md flex-col items-center rounded-lg bg-white px-8 py-9 text-center shadow-2xl dark:bg-slate-900"
        >
          <div className="flex h-28 items-center justify-center">
            <AnimatePresence mode="wait">
              {state.phase === 'processing' ? (
                <motion.div key="p" exit={{ opacity: 0, scale: 0.7 }}>
                  <StackingSquares />
                </motion.div>
              ) : (
                <motion.div
                  key="s"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 14 }}
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/40"
                >
                  <CheckIcon className="h-11 w-11 text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={state.phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`mt-5 text-xl font-bold ${state.phase === 'success' ? 'text-emerald-600' : 'text-gray-900'}`}
            >
              {state.phase === 'success' ? TEXTS[state.kind].done : TEXTS[state.kind].doing}
            </motion.p>
          </AnimatePresence>
          {state.label && state.phase === 'processing' && <p className="mt-1 text-sm text-gray-500">{state.label}</p>}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export const OperationProvider = ({ children }) => {
  const [state, setState] = useState(null);
  const busy = useRef(false);

  /** kind : 'create' | 'update' | 'delete'. Renvoie le résultat de `task`; relance l'erreur si elle échoue. */
  const run = useCallback(async (kind, task, { label } = {}) => {
    if (busy.current) return undefined;
    busy.current = true;
    setState({ kind, phase: 'processing', label });
    const startedAt = Date.now();
    try {
      const result = await task();
      const wait = MIN_PROCESSING_MS - (Date.now() - startedAt);
      if (wait > 0) await sleep(wait);
      setState({ kind, phase: 'success' });
      await sleep(SUCCESS_MS);
      return result;
    } finally {
      setState(null);
      busy.current = false;
    }
  }, []);

  const value = useMemo(() => ({ run }), [run]);
  return (
    <OperationContext.Provider value={value}>
      {children}
      <OperationModal state={state} />
    </OperationContext.Provider>
  );
};
