// src/App.jsx
import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { OperationProvider } from './components/common/OperationProvider';
import 'react-toastify/dist/ReactToastify.css';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute, { PublicOnlyRoute } from './routes/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { useTheme } from './context/ThemeContext';

// Chargement à la demande : le premier affichage reste léger (surtout sur mobile)
const LandingPage = lazy(() => import('./components/open/LandingPage'));
const LoginPage = lazy(() => import('./components/open/LoginPage'));
const RegisterPage = lazy(() => import('./components/open/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./components/open/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./components/open/ResetPasswordPage'));
const Dashboard = lazy(() => import('./components/dashboard/Dashboard'));
const EtudiantsList = lazy(() => import('./components/etudiants/EtudiantsList'));
const EnseignantsList = lazy(() => import('./components/enseignants/EnseignantsList'));
const PresencesList = lazy(() => import('./components/presences/PresencesList'));
const AbsencesList = lazy(() => import('./components/absences/AbsencesList'));
const RetardsList = lazy(() => import('./components/retards/RetardsList'));
const CahierTexteList = lazy(() => import('./components/cahier-texte/CahierTexteList'));
const Profil = lazy(() => import('./components/profil/Profil'));
const Parametres = lazy(() => import('./components/parametres/Parametres'));
const Aides = lazy(() => import('./components/aide/Aides'));

const PageLoader = () => (
  <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Chargement">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-theme-200 border-t-theme-600" />
  </div>
);

function App() {
  const { isAuthenticated } = useAuth();
  const { resolved } = useTheme();

  return (
    <Router>
      <OperationProvider>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Accessible même connecté : le lien reçu par e-mail doit toujours fonctionner */}
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/etudiants" element={<EtudiantsList />} />
            <Route path="/enseignants" element={<EnseignantsList />} />
            <Route path="/presences" element={<PresencesList />} />
            <Route path="/absences" element={<AbsencesList />} />
            <Route path="/retards" element={<RetardsList />} />
            <Route path="/cahier-texte" element={<CahierTexteList />} />
            <Route path="/profil" element={<Profil />} />
            <Route path="/parametres" element={<Parametres />} />
            <Route path="/aide" element={<Aides />} />
          </Route>

          <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </Suspense>
      </OperationProvider>
      {/* Hors de toute condition : les messages (erreur de connexion…) s'affichent aussi avant connexion */}
      <ToastContainer position="top-right" theme={resolved} autoClose={4000} />
    </Router>
  );
}

export default App;
