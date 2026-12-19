// src/components/common/DeleteModal.jsx — confirmation de suppression partagée (icône animée).
// Props : isOpen, onClose, onConfirm (async), entity (ex. « l'étudiant »), name (ex. « Rakoto Jean »).
// Après « Supprimer », l'animation d'opération (OperationProvider) prend le relais.
import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { useOperation } from './OperationProvider';
import { BTN_SECONDARY, MODAL_BTN } from './buttons';

// Corbeille animée : le couvercle s'ouvre et se referme, des feuilles tombent dedans, la corbeille tremble légèrement.
const AnimatedTrash = () => (
  <motion.svg viewBox="0 0 80 90" className="h-24 w-24" aria-hidden="true" animate={{ rotate: [0, -3, 3, -3, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
    {/* feuilles qui tombent dans la corbeille */}
    {[{ x: 30, c: '#fca5a5', d: 0 }, { x: 44, c: '#fecaca', d: 0.5 }, { x: 37, c: '#f87171', d: 1 }].map((p, i) => (
      <motion.rect key={i} x={p.x} width="9" height="12" rx="1.5" fill={p.c} initial={{ y: -2, opacity: 0, rotate: 0 }} animate={{ y: [-2, 30, 36], opacity: [0, 1, 0], rotate: [0, 25, -20] }} transition={{ duration: 1.8, repeat: Infinity, delay: p.d, ease: 'easeIn' }} />
    ))}
    {/* corps */}
    <path d="M17 33h46l-4 42a6 6 0 0 1-6 5.500H27a6 6 0 0 1-6-5.500z" fill="#ef4444" />
    <path d="M17 33h46l-1.200 13H18.200z" fill="#b91c1c" opacity="0.35" />
    {[30, 40, 50].map((x) => (
      <rect key={x} x={x - 1.800} y="43" width="3.600" height="30" rx="1.800" fill="#fff" opacity="0.55" />
    ))}
    {/* couvercle qui s'ouvre */}
    <motion.g style={{ originX: '15%', originY: '100%' }} animate={{ rotate: [0, -28, -28, 0], y: [0, -3, -3, 0] }} transition={{ duration: 1.8, repeat: Infinity, times: [0, 0.25, 0.7, 1], ease: 'easeInOut' }}>
      <rect x="12" y="24" width="56" height="8" rx="3.500" fill="#dc2626" />
      <rect x="30" y="17" width="20" height="8" rx="3" fill="#f87171" />
    </motion.g>
  </motion.svg>
);

const DeleteModal = ({ isOpen, onClose, onConfirm, entity = "l'élément", name }) => {
  const { run } = useOperation();

  const handleDelete = async () => {
    onClose();
    try {
      await run('delete', onConfirm);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
          <div className="fixed inset-0 bg-gray-600/75" />
        </Transition.Child>
        <div className="fixed inset-0 z-10 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-90" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
              <Dialog.Panel className="flex w-full max-w-md flex-col items-center rounded-lg bg-white px-6 py-8 shadow-2xl dark:bg-slate-900">
                <AnimatedTrash />
                <div className="mt-2 flex gap-1.5" aria-hidden="true">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="h-2 w-2 rounded-full bg-red-500" animate={{ opacity: [0.25, 1, 0.25], y: [0, -4, 0] }} transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }} />
                  ))}
                </div>
                <Dialog.Title as="h3" className="mt-5 text-xl font-bold leading-snug text-gray-900">
                  Voulez-vous vraiment supprimer {entity}
                  {name ? <> « <span className="text-red-600">{name}</span> »</> : null} ?
                </Dialog.Title>
                <p className="mt-2 text-sm text-gray-500">Cette action est irréversible.</p>
                <div className="mt-7 flex w-full flex-col-reverse justify-center gap-3 sm:flex-row">
                  <button type="button" onClick={onClose} className={`${BTN_SECONDARY} ${MODAL_BTN}`}>
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className={`inline-flex cursor-pointer items-center justify-center rounded-md bg-red-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 ${MODAL_BTN}`}
                  >
                    Supprimer
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};

export default DeleteModal;
