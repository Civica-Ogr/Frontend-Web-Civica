import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { HomePage } from './pages/HomePage';
import { SuiviDossierPage } from './pages/SuiviDossierPage';
import { DeposerDossierPage } from './pages/DeposerDossierPage';
import { MesDossiersPage } from './pages/MesDossiersPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { SupportPage } from './pages/legal/SupportPage';
import { ConfidentialitePage } from './pages/legal/ConfidentialitePage';
import { MentionsLegalesPage } from './pages/legal/MentionsLegalesPage';
import { CguPage } from './pages/legal/CguPage';
import { CookiesPage } from './pages/legal/CookiesPage';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 font-sans selection:bg-blue-900 selection:text-white">
          <Navbar />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/suivi" element={<SuiviDossierPage />} />
              <Route path="/deposer" element={<DeposerDossierPage />} />
              <Route path="/mes-dossiers" element={<MesDossiersPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              {/* Pages légales */}
              <Route path="/support" element={<SupportPage />} />
              <Route path="/confidentialite" element={<ConfidentialitePage />} />
              <Route path="/mentions-legales" element={<MentionsLegalesPage />} />
              <Route path="/cgu" element={<CguPage />} />
              <Route path="/cookies" element={<CookiesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}
