// src/components/common/Modal.jsx — fenêtre modale partagée (remplace les 6 copies par module)
import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';

const SIZES = {
  xl: 'sm:max-w-xl',
  '2xl': 'sm:max-w-2xl',
  '3xl': 'sm:max-w-3xl',
};

const Modal = ({ isOpen, onClose, title, children, size = '3xl' }) => (
  <Transition.Root show={isOpen} as={Fragment}>
    <Dialog as="div" className="relative z-50" onClose={onClose} static>
      <Transition.Child
        as={Fragment}
        enter="ease-out duration-300"
        enterFrom="opacity-0"
        enterTo="opacity-100"
        leave="ease-in duration-200"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity" />
      </Transition.Child>

      <div className="fixed inset-0 z-10 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-3 text-center sm:p-0">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95 rotate-90"
            enterTo="opacity-100 translate-y-0 sm:scale-100 rotate-0"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 translate-y-0 sm:scale-100 rotate-0"
            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95 -rotate-90"
          >
            <Dialog.Panel
              className={`relative w-full transform rounded-md bg-white px-4 pb-6 pt-5 text-left shadow-xl transition-all dark:bg-slate-900 sm:my-8 sm:p-8 ${SIZES[size] || SIZES['3xl']}`}
            >
              <div className="absolute right-0 top-0 pr-3 pt-3">
                <button
                  type="button"
                  aria-label="Fermer"
                  className="rounded-lg bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-theme-500 focus:ring-offset-2 dark:bg-transparent dark:hover:text-gray-200"
                  onClick={onClose}
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>

              <div className="sm:flex sm:items-start">
                <div className="mt-3 w-full text-center sm:mt-0 sm:text-left">
                  <Dialog.Title as="h3" className="-mt-3 mb-4 text-center text-xl font-semibold text-gray-950 sm:text-2xl">
                    {title}
                  </Dialog.Title>
                  <motion.div
                    initial={{ opacity: 0, y: 300 }}
                    animate={{ opacity: 1, y: 10 }}
                    transition={{ delay: 0.8 }}
                  >
                    {children}
                  </motion.div>
                </div>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </div>
    </Dialog>
  </Transition.Root>
);

export default Modal;
