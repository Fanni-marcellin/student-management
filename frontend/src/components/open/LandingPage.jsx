// src/components/open/LandingPage.jsx — page d'accueil (apparence fixe : claire et bleue).
// Images : voir src/config/images.js (dossier public/img).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, Menu, Star, X } from 'lucide-react';
import { img } from '../../config/images';
import Typewriter from '../common/Typewriter';
import CountUp from './landing/CountUp';
import { usePublicLight } from '../../hooks/usePublicLight';
import { AUDIENCES, BENEFITS, FAQ, FEATURES, MARQUEE, NAV_LINKS, PREVIEW_TEXTS, STATS, STEPS } from './landing/data';

// Défilement fiable vers une ancre (y compris depuis le menu mobile qui se referme)
const HEADER_OFFSET = 88;
function goTo(e, href, after) {
  e.preventDefault();
  after?.();
  const run = () => {
    const el = document.querySelector(href);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top, behavior: 'smooth' });
  };
  setTimeout(run, after ? 320 : 0); // laisse le menu mobile finir de se refermer
}

const GUTTER = 'px-5 sm:px-8 lg:px-12 xl:px-16'; // pleine largeur, marges latérales modérées

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.08, ease: 'easeOut' } }),
};
const Reveal = ({ children, custom = 0, className = '' }) => (
  <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-60px' }} custom={custom} className={className}>
    {children}
  </motion.div>
);

const SectionTitle = ({ kicker, title, text }) => (
  <Reveal className="mx-auto mb-12 max-w-3xl text-center">
    <p className="text-sm font-bold uppercase tracking-widest text-blue-600">{kicker}</p>
    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
    {text && <p className="mt-4 text-lg text-slate-600">{text}</p>}
  </Reveal>
);

/** Nom de l'application : dégradé animé sur tout le texte. */
const Brand = ({ className = 'text-xl' }) => (
  <span className={`animate-gradient-shift bg-gradient-to-r from-blue-600 via-fuchsia-500 to-amber-500 bg-[length:200%_200%] bg-clip-text font-extrabold tracking-tight text-transparent ${className}`}>
    Contrôle présence
  </span>
);

const BTN_DARK = 'inline-flex items-center justify-center gap-2 rounded-md border-2 border-slate-900 bg-slate-900 px-7 py-3 text-base font-bold text-white transition hover:bg-slate-700 hover:border-slate-700';
const BTN_OUTLINE = 'inline-flex items-center justify-center gap-2 rounded-md border-2 border-slate-900 bg-transparent px-7 py-3 text-base font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white';
const BTN_OUTLINE_BLUE = 'inline-flex items-center justify-center gap-2 rounded-md border-2 border-blue-600 bg-transparent px-7 py-3 text-base font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white';

const Header = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled || open ? 'bg-white/95 shadow-sm backdrop-blur' : 'bg-white/80 backdrop-blur-sm'}`}>
      <div className={`flex h-[4.5rem] items-center justify-between gap-6 ${GUTTER}`}>
        <a href="#accueil" className="flex items-center gap-3">
          <img src={img.logoEni} alt="Logo ENI" className="h-12 w-auto object-contain" />
          <Brand className="hidden text-xl sm:inline" />
        </a>

        <nav aria-label="Navigation de la page" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => goTo(e, l.href)} className="rounded-md px-4 py-2 text-[15px] font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/login" className={`${BTN_OUTLINE} hidden !px-6 !py-2.5 !text-[15px] sm:inline-flex`}>Se connecter</Link>
          <Link to="/register" className={`${BTN_OUTLINE_BLUE} hidden !px-6 !py-2.5 !text-[15px] sm:inline-flex`}>S'inscrire</Link>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} className="rounded-md p-2 text-slate-700 hover:bg-slate-100 lg:hidden">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-slate-100 lg:hidden">
            <div className="space-y-1 px-5 py-3">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={(e) => goTo(e, l.href, () => setOpen(false))} className="block rounded-md px-3 py-2.5 font-semibold text-slate-800 hover:bg-blue-50">{l.label}</a>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link to="/login" className={`${BTN_OUTLINE} !px-4 !py-2.5`}>Se connecter</Link>
                <Link to="/register" className={`${BTN_OUTLINE_BLUE} !px-4 !py-2.5`}>S'inscrire</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

/** Collage : 1 grande image + 3 petites qui la chevauchent, badges flottants. */
const HeroCollage = () => {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, reduced ? 0 : -30]);
  const y2 = useTransform(scrollY, [0, 500], [0, reduced ? 0 : 30]);
  const card = 'absolute overflow-hidden rounded-lg border-4 border-white shadow-xl shadow-slate-900/20';
  return (
    <div className="relative mx-auto h-[26rem] w-full max-w-2xl sm:h-[32rem] lg:h-[36rem]">
      <div aria-hidden="true" className="absolute -right-6 top-8 h-40 w-40 rounded-full bg-amber-300/50 blur-2xl" />
      <div aria-hidden="true" className="absolute -left-6 bottom-8 h-48 w-48 rounded-full bg-blue-300/50 blur-2xl" />
      <div aria-hidden="true" className="absolute left-[42%] top-0 h-24 w-24 [background-image:radial-gradient(#2563eb_2px,transparent_2px)] [background-size:14px_14px] opacity-40" />

      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }} style={{ y: y1 }} className={`${card} left-0 top-[5%] h-[88%] w-[60%] rotate-[-2deg]`}>
        <img src={img.heroGrand} alt="Étudiante souriante" className="h-full w-full object-cover" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }} style={{ y: y2 }} className={`${card} right-0 top-0 h-[31%] w-[42%] rotate-[3deg] bg-yellow-400`}>
        <img src={img.heroPetit1} alt="Étudiant avec son sac" className="h-full w-full object-cover object-top" />
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.7 }} className={`${card} right-[9%] top-[34%] z-10 h-[31%] w-[42%] rotate-[-2deg]`}>
        <img src={img.heroPetit2} alt="Étudiant" className="h-full w-full object-cover object-[50%_42%]" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.7 }} style={{ y: y1 }} className={`${card} bottom-0 right-0 h-[31%] w-[42%] rotate-[2deg]`}>
        <img src={img.heroPetit3} alt="Étudiante" className="h-full w-full object-cover object-top" />
      </motion.div>

      {/* Badge « Plus de 300 étudiants » */}
      <motion.div
        animate={reduced ? undefined : { y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
        className="absolute -left-1 bottom-[14%] z-20 flex items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-xl ring-1 ring-slate-200 sm:left-2"
      >
        <div className="flex -space-x-3">
          {img.avatars.slice(0, 4).map((a) => (
            <img key={a} src={a} alt="" className="h-9 w-9 rounded-full border-2 border-white object-cover object-top" />
          ))}
        </div>
        <div className="text-sm leading-tight">
          <p className="font-bold text-slate-900">Plus de 300</p>
          <p className="text-slate-600">étudiants</p>
        </div>
      </motion.div>
      <motion.div
        animate={reduced ? undefined : { y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        className="absolute right-[3%] top-[66%] z-20 hidden items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-xl ring-1 ring-slate-200 sm:flex"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><Check className="h-4 w-4" /></span>
        <span className="text-xs leading-tight"><b className="block text-slate-900">Appel terminé</b><span className="text-slate-500">en quelques clics</span></span>
      </motion.div>
    </div>
  );
};

const Hero = () => (
  <section id="accueil" className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-white to-white" />
      <div className="absolute -left-24 top-10 h-72 w-72 animate-float-slow rounded-full bg-blue-200/50 blur-3xl" />
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgb(147_197_253/0.8)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
    </div>

    <div className={`grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] ${GUTTER}`}>
      <div className="text-center lg:text-left">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-semibold text-blue-700">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-500 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" /></span>
          École Nationale d'Informatique · Fianarantsoa
        </motion.span>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
          Bienvenue sur le site de l'ENI,{' '}
          <span className="block bg-gradient-to-r from-blue-600 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
            <Typewriter texts={['le contrôle de présence simple.', 'des retards maîtrisés.', 'des absences suivies en temps réel.']} cursorClassName="bg-amber-500" pause={1900} />
          </span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mx-auto mt-6 max-w-2xl text-lg text-slate-700 lg:mx-0">
          Au ENI, nous sommes dévoués à la gestion de la présence de vos étudiants : gérez les retards et les absences en temps réel.
          Grâce à notre système intégré, nous assurons transparence, équité et soutien optimal pour favoriser leur réussite.
        </motion.p>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mx-auto mt-3 max-w-2xl text-base text-slate-600 lg:mx-0">
          Étudiants, enseignants, appel, absences, retards, cahier de texte et tableau de bord : tout est réuni dans un seul espace sécurisé, du L1 au M2.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
          <Link to="/register" className={`${BTN_DARK} group w-full sm:w-auto`}>
            Commencer gratuitement
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to="/login" className={`${BTN_OUTLINE} w-full sm:w-auto`}>Se connecter</Link>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-start">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              {img.avatars.map((a) => (<img key={a} src={a} alt="" className="h-10 w-10 rounded-full border-2 border-white object-cover object-top" />))}
            </div>
            <div className="text-left text-sm leading-tight">
              <p className="flex text-amber-400">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}</p>
              <p className="font-bold text-slate-900">Plus de 300 étudiants</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
            {['100 % responsive', 'Données sécurisées', 'Export PDF'].map((t) => (<li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-emerald-500" />{t}</li>))}
          </ul>
        </motion.div>
      </div>
      <HeroCollage />
    </div>
  </section>
);

const Marquee = () => (
  <div aria-hidden="true" className="overflow-hidden border-y border-slate-200 bg-white py-4">
    <div className="flex w-max animate-marquee gap-10 whitespace-nowrap text-sm font-bold uppercase tracking-widest text-slate-400">
      {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => (<span key={i} className="flex items-center gap-10">{m}<span className="text-blue-400">✦</span></span>))}
    </div>
  </div>
);

const Stats = () => (
  <section aria-label="Chiffres clés" className="bg-blue-600 py-12 text-white">
    <div className={`grid grid-cols-2 gap-8 lg:grid-cols-4 ${GUTTER}`}>
      {STATS.map((s, i) => (
        <Reveal key={s.label} custom={i} className="text-center">
          <p className="text-5xl font-extrabold"><CountUp value={s.value} suffix={s.suffix} /></p>
          <p className="mt-1 text-lg font-semibold">{s.label}</p>
          <p className="text-sm text-blue-100">{s.hint}</p>
        </Reveal>
      ))}
    </div>
  </section>
);

const Features = () => (
  <section id="fonctionnalites" className={`scroll-mt-20 py-20 ${GUTTER}`}>
    <SectionTitle kicker="Fonctionnalités" title="Tout ce qu'il faut pour suivre l'assiduité" text="Des modules complémentaires, réunis dans une seule application simple à prendre en main." />
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {FEATURES.map(({ icon: Icon, title, text, tone }, i) => (
        <Reveal key={title} custom={i % 4}>
          <motion.article whileHover={{ y: -6 }} className="group h-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl">
            <span className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${tone} text-white shadow-lg transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}>
              <Icon className="h-6 w-6" />
            </span>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="mt-2 text-slate-600">{text}</p>
          </motion.article>
        </Reveal>
      ))}
    </div>
  </section>
);

/** Aperçu : onglets qui changent la capture d'écran de l'application. */
const Preview = () => {
  const [tab, setTab] = useState(0);
  const labels = ['Tableau de bord', 'Étudiants', 'Présences', 'Cahier de texte'];
  return (
    <section id="apercu" className={`scroll-mt-20 bg-slate-50 py-20 ${GUTTER}`}>
      <SectionTitle kicker="Aperçu" title="Découvrez l'application" text="Une interface claire, pensée pour aller vite, en mode clair comme en mode sombre." />
      <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.4fr]">
        <div>
          <div className="space-y-2">
            {labels.map((l, i) => (
              <button key={l} type="button" onClick={() => setTab(i)} className={`block w-full rounded-md border-l-4 px-5 py-4 text-left transition-colors ${tab === i ? 'border-blue-600 bg-white shadow-sm' : 'border-transparent hover:bg-white/70'}`}>
                <span className={`text-lg font-bold ${tab === i ? 'text-blue-700' : 'text-slate-700'}`}>{l}</span>
                {tab === i && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-1 text-sm text-slate-600">{PREVIEW_TEXTS[i]}</motion.p>}
              </button>
            ))}
          </div>
        </div>
        <Reveal>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl shadow-blue-900/10">
            <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
              <span className="h-3 w-3 rounded-full bg-red-400" /><span className="h-3 w-3 rounded-full bg-yellow-400" /><span className="h-3 w-3 rounded-full bg-green-400" />
            </div>
            <div className="relative aspect-[16/10] bg-slate-100">
              <AnimatePresence mode="wait">
                <motion.img key={tab} src={img.slides[tab].src} alt={img.slides[tab].alt} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} className="absolute inset-0 h-full w-full object-cover object-left-top" />
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

const HowItWorks = () => (
  <section id="fonctionnement" className={`scroll-mt-20 py-20 ${GUTTER}`}>
    <SectionTitle kicker="Fonctionnement" title="Opérationnel en quatre étapes" />
    <ol className="relative grid gap-8 md:grid-cols-4">
      <div aria-hidden="true" className="absolute left-0 right-0 top-7 hidden h-0.5 bg-gradient-to-r from-transparent via-blue-300 to-transparent md:block" />
      {STEPS.map(({ icon: Icon, title, text }, i) => (
        <Reveal key={title} custom={i}>
          <li className="relative text-center">
            <span className="relative z-10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-8 ring-white"><Icon className="h-6 w-6" /></span>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Étape {i + 1}</p>
            <h3 className="mt-1 font-bold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm text-slate-600">{text}</p>
          </li>
        </Reveal>
      ))}
    </ol>
  </section>
);

const Benefits = () => (
  <section className={`bg-slate-900 py-20 text-white ${GUTTER}`}>
    <Reveal className="mx-auto mb-12 max-w-3xl text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-blue-400">Pourquoi nous choisir</p>
      <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Gagnez du temps à chaque séance</h2>
      <p className="mt-4 text-lg text-slate-300">Moins d'administratif, plus de temps pour enseigner et accompagner les étudiants.</p>
    </Reveal>
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {BENEFITS.map((b, i) => (
        <Reveal key={b.title} custom={i % 3}>
          <div className="h-full rounded-lg border border-slate-700 bg-slate-800/60 p-6 transition hover:border-blue-500 hover:bg-slate-800">
            <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-blue-600"><Check className="h-5 w-5" /></span>
            <h3 className="text-lg font-bold">{b.title}</h3>
            <p className="mt-2 text-slate-300">{b.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const Audiences = () => (
  <section id="pour-qui" className={`scroll-mt-20 py-20 ${GUTTER}`}>
    <SectionTitle kicker="Pour qui ?" title="Conçu pour toute l'école" text="L'administration, les enseignants et les étudiants y trouvent chacun leur compte." />
    <div className="grid gap-8 md:grid-cols-3">
      {AUDIENCES.map((a, i) => (
        <Reveal key={a.title} custom={i}>
          <article className="group h-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-xl">
            <div className="aspect-[16/10] overflow-hidden"><img src={img[a.image]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" /></div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-slate-900">{a.title}</h3>
              <p className="mt-2 text-slate-600">{a.text}</p>
              <ul className="mt-4 space-y-2">{a.points.map((p) => (<li key={p} className="flex items-center gap-2 text-sm text-slate-700"><Check className="h-4 w-4 flex-shrink-0 text-emerald-500" />{p}</li>))}</ul>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  </section>
);

const Faq = () => {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className={`scroll-mt-20 bg-slate-50 py-20 ${GUTTER}`}>
      <div className="mx-auto max-w-3xl">
        <SectionTitle kicker="FAQ" title="Questions fréquentes" />
        <div className="space-y-3">
          {FAQ.map((item, i) => (
            <Reveal key={item.q} custom={i}>
              <div className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200">
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-slate-900">
                  {item.q}
                  <ChevronDown className={`h-5 w-5 flex-shrink-0 text-blue-600 transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}><p className="px-5 pb-4 text-slate-600">{item.a}</p></motion.div>)}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

const Cta = () => (
  <section className={`py-20 ${GUTTER}`}>
    <Reveal>
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-blue-700 via-blue-600 to-sky-500 bg-[length:200%_200%] animate-gradient-shift px-6 py-14 text-center text-white shadow-2xl sm:px-12">
        <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-10 -right-10 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
        <h2 className="relative text-3xl font-extrabold sm:text-4xl">Prêt à simplifier le suivi de présence ?</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-blue-50">Créez votre compte gratuitement et faites votre premier appel en quelques minutes.</p>
        <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/register" className="rounded-md border-2 border-white bg-white px-7 py-3 font-bold text-blue-700 transition hover:bg-blue-50">Créer mon compte</Link>
          <Link to="/login" className="rounded-md border-2 border-white px-7 py-3 font-bold text-white transition hover:bg-white/10">J'ai déjà un compte</Link>
        </div>
      </div>
    </Reveal>
  </section>
);

const Footer = () => (
  <footer className={`border-t border-slate-200 bg-white py-12 ${GUTTER}`}>
    <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <div>
        <div className="flex items-center gap-3"><img src={img.logoEni} alt="Logo ENI" className="h-12 w-auto" /><Brand /></div>
        <p className="mt-4 max-w-sm text-sm text-slate-600">Application de gestion des étudiants, des présences, des absences, des retards et du cahier de texte de l'École Nationale d'Informatique.</p>
      </div>
      <div><p className="mb-3 font-bold text-slate-900">Application</p><ul className="space-y-2 text-sm text-slate-600"><li><a className="hover:text-blue-600" href="#fonctionnalites" onClick={(e) => goTo(e, "#fonctionnalites")}>Fonctionnalités</a></li><li><a className="hover:text-blue-600" href="#apercu" onClick={(e) => goTo(e, "#apercu")}>Aperçu</a></li><li><a className="hover:text-blue-600" href="#fonctionnement" onClick={(e) => goTo(e, "#fonctionnement")}>Fonctionnement</a></li></ul></div>
      <div><p className="mb-3 font-bold text-slate-900">Accès</p><ul className="space-y-2 text-sm text-slate-600"><li><Link className="hover:text-blue-600" to="/login">Connexion</Link></li><li><Link className="hover:text-blue-600" to="/register">Inscription</Link></li><li><Link className="hover:text-blue-600" to="/forgot-password">Mot de passe oublié</Link></li></ul></div>
      <div><p className="mb-3 font-bold text-slate-900">Ressources</p><ul className="space-y-2 text-sm text-slate-600"><li><a className="hover:text-blue-600" href="#pour-qui" onClick={(e) => goTo(e, "#pour-qui")}>Pour qui ?</a></li><li><a className="hover:text-blue-600" href="#faq" onClick={(e) => goTo(e, "#faq")}>FAQ</a></li></ul></div>
    </div>
    <p className="mt-10 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">© {new Date().getFullYear()} Contrôle présence — ENI. Tous droits réservés.</p>
  </footer>
);

const LandingPage = () => {
  usePublicLight();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return (
    <div className="public-fixed min-h-screen w-full bg-white text-slate-900">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-gradient-to-r from-blue-600 via-fuchsia-500 to-amber-500" />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Stats />
        <Features />
        <Preview />
        <HowItWorks />
        <Benefits />
        <Audiences />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
