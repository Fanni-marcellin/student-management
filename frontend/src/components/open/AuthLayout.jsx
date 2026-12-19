// src/components/open/AuthLayout.jsx
// Structure commune des pages d'authentification : panneau animé à gauche, formulaire à droite.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { KeyRound, LockKeyhole, Mail, ShieldCheck, Fingerprint, CheckCircle2 } from 'lucide-react';
import { img } from '../../config/images';
import BrandMark from '../common/BrandMark';
import { usePublicLight } from '../../hooks/usePublicLight';

const SLIDES = [
  {
    ...img.slides[0],
    title: 'Un tableau de bord clair',
    text: "Visualisez les effectifs, présences, absences et retards de chaque niveau, de la L1 au M2, en un seul coup d'œil.",
  },
  {
    ...img.slides[1],
    title: 'Gérez vos étudiants simplement',
    text: 'Ajoutez, modifiez ou retrouvez un étudiant en quelques secondes, avec sa photo, son CIN et ses contacts.',
  },
  {
    ...img.slides[2],
    title: 'Un appel rapide, sans papier',
    text: 'Marquez présent, absent ou en retard en quelques clics, puis exportez vos listes en PDF.',
  },
  {
    ...img.slides[3],
    title: 'Un cahier de texte numérique',
    text: 'Les enseignants consignent chaque séance, signature comprise, et retrouvent tout l’historique.',
  },
];

/** Panneau « diaporama » : captures de l'application, texte qui change toutes les 5,5 s. */
const SlidesPanel = () => {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5500);
    return () => clearInterval(timer);
  }, [reduced]);

  const slide = SLIDES[index];
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-br from-blue-50 via-white to-sky-50">
      <div className="absolute -left-16 -top-16 h-64 w-64 animate-float-slow rounded-full bg-blue-200/50 blur-3xl" />
      <div className="absolute -bottom-20 -right-10 h-72 w-72 animate-float-slow rounded-full bg-sky-200/50 blur-3xl [animation-delay:-6s]" />

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 pt-8 xl:px-4">
        <div className="relative w-full animate-float">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-blue-900/15">
            <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
            </div>
            <div className="relative aspect-[16/10] bg-slate-100">
              <AnimatePresence mode="sync">
                <motion.img
                  key={slide.src}
                  src={slide.src}
                  alt={slide.alt}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1 }}
                  className="absolute inset-0 h-full w-full object-cover object-left-top"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 px-8 pb-8 pt-6 text-center">
        <AnimatePresence mode="wait">
          <motion.div key={index} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
            <h2 className="text-2xl font-bold text-slate-900 xl:text-3xl">{slide.title}</h2>
            <p className="mx-auto mt-2 max-w-md text-base text-slate-600">{slide.text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Diapositives">
          {SLIDES.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Diapositive ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all duration-500 ${i === index ? 'w-7 bg-blue-600' : 'w-2 bg-slate-300 hover:bg-slate-400'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/** Panneau « sécurité » (mot de passe oublié / réinitialisation) : icône animée à la place de l'image. */
const SecurityPanel = ({ variant }) => {
  const reset = variant === 'reset';
  const Main = reset ? ShieldCheck : KeyRound;
  const orbit = [Mail, LockKeyhole, Fingerprint];
  const steps = reset
    ? ['Lien vérifié', 'Choisissez un nouveau mot de passe', 'Reconnectez-vous en toute sécurité']
    : ['Saisissez votre adresse e-mail', 'Ouvrez le lien reçu par e-mail', 'Choisissez un nouveau mot de passe'];
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-white to-sky-50 px-8 py-10">
      <div className="absolute -left-16 -top-16 h-64 w-64 animate-float-slow rounded-full bg-blue-200/50 blur-3xl" />
      <div className="absolute -bottom-20 -right-10 h-72 w-72 animate-float-slow rounded-full bg-sky-200/50 blur-3xl [animation-delay:-6s]" />
      <div className="relative z-10 flex h-56 w-56 items-center justify-center">
        {[0, 1, 2].map((i) => (
          <span key={i} className="absolute h-28 w-28 animate-pulse-ring rounded-full border border-blue-400/60" style={{ animationDelay: `${i * 0.8}s` }} />
        ))}
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 24, ease: 'linear' }} className="absolute inset-0" aria-hidden="true">
          {orbit.map((Icon, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-600 shadow-md ring-1 ring-blue-100"
              style={{ transform: `rotate(${i * 120}deg) translateY(-104px) rotate(${-i * 120}deg)` }}
            >
              <motion.span animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 24, ease: 'linear' }}>
                <Icon className="h-5 w-5" />
              </motion.span>
            </span>
          ))}
        </motion.div>
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120 }}
          className="relative flex h-24 w-24 animate-float items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-800 text-white shadow-xl shadow-blue-600/30"
        >
          <Main className="h-12 w-12" strokeWidth={1.75} />
        </motion.div>
      </div>

      <div className="relative z-10 mt-6 max-w-md text-center">
        <h2 className="text-xl font-bold text-slate-900">{reset ? 'Nouveau départ, en toute sécurité' : 'Mot de passe oublié ?'}</h2>
        <p className="mt-2 text-sm text-slate-600">
          {reset ? 'Votre lien est valable 30 minutes et ne peut servir qu’une fois.' : 'Pas de panique : retrouvez l’accès à votre compte en quelques instants.'}
        </p>
        <ol className="mt-5 space-y-2.5 text-left">
          {steps.map((step, i) => (
            <motion.li key={step} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.25 }} className="flex items-center gap-3 rounded-lg bg-white px-4 py-2.5 shadow-sm ring-1 ring-slate-200">
              <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-500" />
              <span className="text-sm text-slate-700">{step}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
};

/**
 * Pages d'authentification : une carte centrée (taille raisonnable) avec le panneau animé à gauche
 * et le formulaire à droite. Apparence fixe : toujours claire et bleue, indépendante du thème de l'application.
 */
const AuthLayout = ({ variant = 'login', title, subtitle, children, footer }) => {
  usePublicLight();
  return (
    <div className="public-fixed flex min-h-screen items-center justify-center bg-slate-100 p-3 text-gray-900 sm:p-6">
      <div className="grid w-full max-w-[90rem] overflow-hidden rounded-xl bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-slate-200 lg:min-h-[50rem] lg:grid-cols-2 xl:grid-cols-[1.35fr_1fr]">
        <div className="relative hidden lg:block">
          <div className="absolute inset-0">{variant === 'forgot' || variant === 'reset' ? <SecurityPanel variant={variant} /> : <SlidesPanel />}</div>
        </div>

        <div className="relative flex flex-col">
          <div className="px-4 pt-4 sm:px-6">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100">
              <ArrowLeftIcon className="h-4 w-4" /> Accueil
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-center px-5 py-6 sm:px-10">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
              <div className="mb-6 text-center">
                {/* Icône visible sur ordinateur ET sur mobile */}
                <BrandMark className="mx-auto mb-4 h-14 w-14" />
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
                {subtitle && <p className="mt-2 text-sm text-gray-600 sm:text-base">{subtitle}</p>}
              </div>
              {children}
              {footer && <div className="mt-6 text-center text-sm text-gray-600">{footer}</div>}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
