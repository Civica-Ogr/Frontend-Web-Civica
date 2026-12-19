import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { MobileAppBanner } from './components/common/MobileAppBanner';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { RouteSeoManager } from './components/common/RouteSeoManager';
import { ScrollToTop } from './components/common/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { SuiviDossierPage } from './pages/SuiviDossierPage';
import { DeposerDossierPage } from './pages/DeposerDossierPage';
import { MesDossiersPage } from './pages/MesDossiersPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { AgentDashboardPage } from './pages/AgentDashboardPage';
import { ResponsableDashboardPage } from './pages/ResponsableDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { SupportPage } from './pages/legal/SupportPage';
import { ConfidentialitePage } from './pages/legal/ConfidentialitePage';
import { MentionsLegalesPage } from './pages/legal/MentionsLegalesPage';
import { CguPage } from './pages/legal/CguPage';
import { CookiesPage } from './pages/legal/CookiesPage';
import { CivicaIaAssistantWidget } from './components/ia/CivicaIaAssistantWidget';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <RouteSeoManager />
        <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 font-sans selection:bg-blue-900 selection:text-white">
          <MobileAppBanner />
          <Navbar />

          <main className="flex-1">
            <Routes>
              {/* Espace Public & Citoyen */}
              <Route path="/" element={<HomePage />} />
              <Route path="/suivi" element={<SuiviDossierPage />} />
              <Route path="/deposer" element={<DeposerDossierPage />} />
              <Route path="/mes-dossiers" element={<MesDossiersPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />

              {/* Espace Agent Administratif */}
              <Route
                path="/agent/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_AGENT', 'ROLE_SOUS_RESPONSABLE', 'ROLE_RESPONSABLE']}>
                    <AgentDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/agent" element={<Navigate to="/agent/dashboard" replace />} />

              {/* Espace Supervision (Responsable d'Organisation & Sous-Responsable de Service) */}
              <Route
                path="/responsable/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_SOUS_RESPONSABLE', 'ROLE_RESPONSABLE']}>
                    <ResponsableDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/responsable" element={<Navigate to="/responsable/dashboard" replace />} />

              {/* Espace Administrateur Principal (Super Admin) */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

              {/* Paramètres du compte (tous rôles connectés) */}
              <Route
                path="/parametres"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Pages légales */}
              <Route path="/support" element={<SupportPage />} />
              <Route path="/confidentialite" element={<ConfidentialitePage />} />
              <Route path="/mentions-legales" element={<MentionsLegalesPage />} />
              <Route path="/cgu" element={<CguPage />} />
              <Route path="/cookies" element={<CookiesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <CivicaIaAssistantWidget />
        </div>
      </Router>
    </AuthProvider>
  );
}
