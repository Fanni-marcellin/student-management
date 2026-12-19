// src/components/parametres/Parametres.jsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckIcon, PaintBrushIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { ColorSwatches, MODE_OPTIONS } from '../common/ThemeControls';
import Avatar from '../common/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const Section = ({ icon: Icon, title, description, children }) => (
  <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-gray-50 p-4 dark:bg-slate-900 sm:p-6">
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-theme-100 text-theme-600 dark:bg-theme-500/20 dark:text-theme-300">
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </div>
    {children}
  </motion.section>
);

/** Petite maquette qui montre à quoi ressemble chaque mode. */
const ModePreview = ({ id }) => {
  const dark = id === 'dark';
  const system = id === 'system';
  const bar = (d) => (d ? 'bg-slate-700' : 'bg-slate-200');
  const page = (d) => (d ? 'bg-slate-900' : 'bg-white');
  const half = (d, side) => (
    <div className={`flex flex-1 gap-1 p-1.5 ${page(d)} ${side}`}>
      <div className={`w-4 rounded ${bar(d)}`} />
      <div className="flex flex-1 flex-col gap-1">
        <div className="h-1.5 w-2/3 rounded-full bg-theme-500" />
        <div className={`h-1.5 rounded-full ${bar(d)}`} />
        <div className={`h-1.5 w-1/2 rounded-full ${bar(d)}`} />
      </div>
    </div>
  );
  return (
    <div className="flex h-16 overflow-hidden rounded-md border border-gray-300 dark:border-slate-600">
      {system ? (<>{half(false)}{half(true)}</>) : half(dark)}
    </div>
  );
};

const Parametres = () => {
  const { user } = useAuth();
  const { mode, setMode, color } = useTheme();
  const fullName = [user?.prenom, user?.nom].filter(Boolean).join(' ');

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Paramètres</h1>
        <p className="text-gray-600">Personnalisez l'apparence de l'application. Vos choix sont mémorisés sur cet appareil.</p>
      </div>

      <Section icon={PaintBrushIcon} title="Mode d'affichage" description="Choisissez entre le mode clair, le mode sombre ou laissez l'appareil décider.">
        <div role="radiogroup" aria-label="Mode d'affichage" className="grid gap-3 sm:grid-cols-3">
          {MODE_OPTIONS.map(({ id, label, hint }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setMode(id)}
                className={`relative rounded-xl border-2 bg-white p-3 text-left transition hover:border-theme-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500 dark:bg-slate-950 ${active ? 'border-theme-500' : 'border-transparent'}`}
              >
                <ModePreview id={id} />
                <p className="mt-3 flex items-center gap-2 font-semibold">
                  {label}
                  {active && <CheckIcon className="h-4 w-4 stroke-[3] text-theme-600 dark:text-theme-400" />}
                </p>
                <p className="text-xs text-gray-500">{hint}</p>
              </button>
            );
          })}
        </div>
      </Section>

      <Section icon={PaintBrushIcon} title="Couleur du thème" description={`Couleur actuelle : ${color.label}. Elle s'applique aux icônes, boutons et liens.`}>
        <ColorSwatches size="h-10 w-10" />
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg bg-white p-4 dark:bg-slate-950">
          <span className="rounded-lg bg-theme-600 px-4 py-2 text-sm font-semibold text-white">Bouton</span>
          <span className="rounded-lg border border-theme-500 px-4 py-2 text-sm font-semibold text-theme-600 dark:text-theme-300">Secondaire</span>
          <span className="text-sm font-medium text-theme-600 underline dark:text-theme-400">Lien</span>
          <span className="rounded-full bg-theme-100 px-3 py-1 text-xs font-semibold text-theme-700 dark:bg-theme-500/20 dark:text-theme-200">Badge</span>
        </div>
      </Section>

      <Section icon={UserCircleIcon} title="Mon compte" description="Photo, identité et mot de passe se gèrent depuis votre profil.">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <Avatar src={user?.photo} name={fullName} className="h-12 w-12" />
            <div>
              <p className="font-semibold">{fullName}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
          </div>
          <Link to="/profil" className="rounded-lg bg-theme-600 px-4 py-2 text-sm font-semibold text-white hover:bg-theme-700">
            Modifier mon profil
          </Link>
        </div>
      </Section>
    </div>
  );
};

export default Parametres;
