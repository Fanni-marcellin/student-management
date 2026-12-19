// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="z-10 flex-shrink-0 border-t border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 dark:bg-slate-950 sm:px-6">
    <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
      <p className="text-center sm:text-left">© {new Date().getFullYear()} Contrôle présence — ENI. Tous droits réservés.</p>
      <nav aria-label="Liens légaux" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
        <Link to="/aide#confidentialite" className="hover:text-theme-600 dark:hover:text-theme-400">Politique de confidentialité</Link>
        <Link to="/aide#conditions" className="hover:text-theme-600 dark:hover:text-theme-400">Conditions d'utilisation</Link>
        <Link to="/aide#contact" className="hover:text-theme-600 dark:hover:text-theme-400">Contact</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
