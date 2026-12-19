// src/components/aide/Aides.jsx
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { HiUsers, HiAcademicCap, HiClipboardDocumentCheck, HiExclamationCircle, HiClock, HiBookOpen } from 'react-icons/hi2';
import { ChevronDownIcon, EnvelopeIcon, MagnifyingGlassIcon, ShieldCheckIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

const MODULES = [
  { to: '/etudiants', icon: HiUsers, color: 'text-blue-500', title: 'Étudiants', text: "Cette page permet d'inscrire ou de réinscrire tous les étudiants pour chaque niveau de classe (L1, L2, L3, M1, M2)." },
  { to: '/enseignants', icon: HiAcademicCap, color: 'text-green-500', title: 'Enseignants', text: "Cette page contient la liste de tous les enseignants qui travaillent à l'École Nationale d'Informatique (ENI)." },
  { to: '/presences', icon: HiClipboardDocumentCheck, color: 'text-yellow-500', title: 'Présences', text: 'Cette page traite la présence de tous les étudiants (absents, présents, en retard) spécifiquement.' },
  { to: '/absences', icon: HiExclamationCircle, color: 'text-red-500', title: 'Absences', text: "Cette page reçoit toutes les données des étudiants qui sont en statut d'absent par niveau de classe." },
  { to: '/retards', icon: HiClock, color: 'text-purple-500', title: 'Retards', text: 'Cette page reçoit toutes les données des étudiants qui sont en retard.' },
  { to: '/cahier-texte', icon: HiBookOpen, color: 'text-pink-500', title: 'Cahier de texte', text: "Cette page traite du cours que l'enseignant a suivi, qu'il ait fait un examen, une leçon ou un projet, et elle est entièrement liée au tableau." },
];

const STEPS = [
  { title: 'Enregistrez vos étudiants et enseignants', text: 'Depuis les pages « Étudiants » et « Enseignants », ajoutez chaque personne avec sa photo.' },
  { title: 'Faites l\'appel dans « Présences »', text: 'Choisissez le niveau, la matière et la date, puis marquez chaque étudiant présent, absent ou en retard.' },
  { title: 'Suivez absences et retards', text: 'Les pages « Absences » et « Retards » regroupent automatiquement les étudiants concernés.' },
  { title: 'Consultez le tableau de bord', text: 'Le dashboard résume la situation par niveau, de la L1 au M2.' },
];

const FAQ = [
  { q: 'Comment ajouter un étudiant ?', a: "Ouvrez la page « Étudiants », choisissez le niveau puis cliquez sur le bouton « + ». Renseignez le numéro d'inscription, le nom, le CIN (10 chiffres), le téléphone (10 chiffres), l'e-mail et, si vous le souhaitez, une photo." },
  { q: 'Comment modifier ou supprimer un étudiant ou un enseignant ?', a: "Dans le tableau, utilisez les trois boutons de la colonne « Actions » : l'œil affiche les détails, le crayon modifie, la corbeille supprime (une confirmation est demandée)." },
  { q: "Comment fonctionne l'heure d'entrée ?", a: "Elle se règle par niveau dans la page « Présences » et sert de référence pour calculer le retard d'un étudiant." },
  { q: 'Puis-je exporter les listes ?', a: "Oui : les listes des pages « Présences » et « Retards » peuvent être exportées en PDF." },
  { q: "J'ai oublié mon mot de passe, que faire ?", a: "Sur la page de connexion, cliquez sur « Mot de passe oublié ? », saisissez votre e-mail et suivez le lien reçu (valable 30 minutes)." },
  { q: "Comment changer le thème ou passer en mode sombre ?", a: "Utilisez l'icône soleil/lune de la barre de navigation, ou la page « Paramètres ». La couleur du thème se choisit aussi en bas de la barre latérale." },
  { q: 'Comment changer ma photo de profil ?', a: "Cliquez sur votre avatar en haut à droite puis « Changer la photo », ou ouvrez « Mon Profil »." },
];

// Apparition au défilement (désactivée si l'utilisateur préfère moins d'animations)
const rise = (reduced, i = 0) =>
  reduced
    ? {}
    : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-40px' }, transition: { duration: 0.45, delay: Math.min(i, 6) * 0.07, ease: 'easeOut' } };

const Faq = ({ item, open, onToggle, motionProps }) => (
  <motion.div {...motionProps} className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-md dark:ring-slate-800">
    <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium">
      <span>{item.q}</span>
      <ChevronDownIcon className={`h-5 w-5 flex-shrink-0 text-theme-600 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
    </button>
    <AnimatePresence initial={false}>
      {open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
          <p className="px-5 pb-4 text-gray-600">{item.a}</p>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

const Aides = () => {
  const [query, setQuery] = useState('');
  const [openIndex, setOpenIndex] = useState(0);
  const reduced = useReducedMotion();

  const q = query.trim().toLowerCase();
  const modules = useMemo(() => MODULES.filter((m) => !q || `${m.title} ${m.text}`.toLowerCase().includes(q)), [q]);
  const faq = useMemo(() => FAQ.filter((f) => !q || `${f.q} ${f.a}`.toLowerCase().includes(q)), [q]);

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <motion.header initial={reduced ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-theme-600 to-theme-800 px-5 py-8 text-white sm:px-10 sm:py-12">
        <motion.div aria-hidden="true" animate={reduced ? undefined : { scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }} transition={{ duration: 6, repeat: Infinity }} className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <h1 className="relative text-2xl font-bold sm:text-3xl">Centre d'aide</h1>
        <p className="relative mt-2 max-w-xl text-white/85">Découvrez comment utiliser Contrôle présence, page par page.</p>
        <label className="relative mt-6 block max-w-xl">
          <span className="sr-only">Rechercher dans l'aide</span>
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher : photo, retard, mot de passe…"
            className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-4 text-gray-900 shadow-lg outline-none ring-2 ring-transparent placeholder:text-gray-400 focus:ring-white/70 dark:bg-slate-900 dark:text-white"
          />
        </label>
      </motion.header>

      {!q && (
        <section aria-labelledby="demarrage">
          <motion.h2 {...rise(reduced)} id="demarrage" className="mb-4 text-xl font-bold">Démarrer en 4 étapes</motion.h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <motion.li key={step.title} {...rise(reduced, i)} whileHover={reduced ? undefined : { y: -4 }} className="rounded-xl bg-gray-50 p-5 dark:bg-slate-900">
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-theme-600 font-bold text-white">{i + 1}</span>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-gray-600">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="modules">
        <motion.h2 {...rise(reduced)} id="modules" className="mb-4 text-xl font-bold">Les pages de l'application</motion.h2>
        {modules.length === 0 ? (
          <p className="text-gray-500">Aucune page ne correspond à « {query} ».</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modules.map(({ to, icon: Icon, color, title, text }, i) => (
              <motion.div key={to} {...rise(reduced, i)} whileHover={reduced ? undefined : { y: -6, scale: 1.02 }} className="flex flex-col items-center rounded-lg bg-white p-6 text-center shadow-md ring-1 ring-gray-100 transition-shadow hover:shadow-xl dark:ring-slate-800">
                <Icon className={`mb-2 text-4xl ${color}`} />
                <h3 className="mb-2 text-xl font-semibold">{title}</h3>
                <p className="mb-4 flex-1 text-gray-600">{text}</p>
                <Link to={to} className="font-medium text-theme-600 transition-colors hover:text-theme-800 dark:text-theme-400 dark:hover:text-theme-200">Ouvrir la page →</Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="faq">
        <motion.h2 {...rise(reduced)} id="faq" className="mb-4 text-xl font-bold">Questions fréquentes</motion.h2>
        {faq.length === 0 ? (
          <p className="text-gray-500">Aucune question ne correspond à « {query} ».</p>
        ) : (
          <div className="space-y-3">
            {faq.map((item, i) => (
              <Faq key={item.q} motionProps={rise(reduced, i)} item={item} open={q ? true : openIndex === i} onToggle={() => setOpenIndex(openIndex === i ? -1 : i)} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <motion.article id="confidentialite" {...rise(reduced, 0)} className="scroll-mt-24 rounded-xl bg-gray-50 p-6 dark:bg-slate-900">
          <ShieldCheckIcon className="mb-2 h-8 w-8 text-theme-600 dark:text-theme-400" />
          <h2 className="mb-2 text-lg font-semibold">Politique de confidentialité</h2>
          <p className="text-sm text-gray-600">Les données (identité, présences, photos) servent uniquement à la gestion pédagogique de l'établissement. Les mots de passe sont chiffrés et l'accès aux données exige une connexion.</p>
        </motion.article>
        <motion.article id="conditions" {...rise(reduced, 1)} className="scroll-mt-24 rounded-xl bg-gray-50 p-6 dark:bg-slate-900">
          <DocumentTextIcon className="mb-2 h-8 w-8 text-theme-600 dark:text-theme-400" />
          <h2 className="mb-2 text-lg font-semibold">Conditions d'utilisation</h2>
          <p className="text-sm text-gray-600">L'accès est réservé au personnel autorisé. Chacun est responsable de la confidentialité de ses identifiants et de l'exactitude des informations saisies.</p>
        </motion.article>
        <motion.article id="contact" {...rise(reduced, 2)} className="scroll-mt-24 rounded-xl bg-gray-50 p-6 dark:bg-slate-900">
          <EnvelopeIcon className="mb-2 h-8 w-8 text-theme-600 dark:text-theme-400" />
          <h2 className="mb-2 text-lg font-semibold">Contact</h2>
          <p className="text-sm text-gray-600">Une question, un problème ? Adressez-vous à l'administrateur de l'École Nationale d'Informatique (ENI), Fianarantsoa.</p>
        </motion.article>
      </section>
    </div>
  );
};

export default Aides;
