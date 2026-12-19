// src/components/layout/AppLayout.jsx — structure des pages connectées
import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

const readCollapsed = () => {
  try {
    return localStorage.getItem('sidebar-collapsed') === '1';
  } catch {
    return false;
  }
};

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);

  useEffect(() => setMobileOpen(false), [pathname]);

  // Défile vers l'ancre (#contact…) ou en haut de page à chaque navigation
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) return void setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname, hash]);

  const toggle = () =>
    setCollapsed((c) => {
      try {
        localStorage.setItem('sidebar-collapsed', c ? '0' : '1');
      } catch {
        /* ignoré */
      }
      return !c;
    });

  // La page ne défile jamais : seule la zone <main> défile. Barre de navigation et pied de page restent fixes.
  // `overflow-clip` (et non `hidden`) empêche le navigateur de « faire défiler » ces conteneurs tout seul.
  return (
    <div className="fixed inset-0 flex overflow-clip bg-white dark:bg-slate-950">
      <Sidebar collapsed={collapsed} onToggle={toggle} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className={`flex h-full min-w-0 flex-1 flex-col overflow-clip transition-[padding] duration-300 ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <Navbar onOpenMenu={() => setMobileOpen(true)} />
        <main ref={mainRef} className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-6">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default AppLayout;
