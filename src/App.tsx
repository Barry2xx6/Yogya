import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate, Link } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { LanguageProvider, useI18n } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { BottomTabBar } from './components/BottomTabBar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { ScholarshipDetailPage } from './pages/ScholarshipDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { DocumentsPage } from './pages/DocumentsPage';
import { SavedPage } from './pages/SavedPage';
import { SettingsPage } from './pages/SettingsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminRouteGuard } from './components/AdminRouteGuard';
import { SplashScreen } from './components/SplashScreen';
import { BrandLogo } from './components/BrandLogo';

// Scroll to top on route navigation
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppRoutes() {
  const { isAuthenticated, user } = useApp();

  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<HomePage />} />
      <Route 
        path="/login" 
        element={
          isAuthenticated 
            ? (user?.profileComplete ? <Navigate to="/dashboard" replace /> : <Navigate to="/onboarding" replace />)
            : <LoginPage />
        } 
      />
      <Route 
        path="/signup" 
        element={
          isAuthenticated 
            ? (user?.profileComplete ? <Navigate to="/dashboard" replace /> : <Navigate to="/onboarding" replace />)
            : <SignUpPage />
        } 
      />
      <Route 
        path="/forgot-password" 
        element={<ForgotPasswordPage />} 
      />
      <Route 
        path="/privacy-policy" 
        element={<PrivacyPolicyPage />} 
      />
      <Route 
        path="/terms" 
        element={<TermsPage />} 
      />

      {/* Mandatory Onboarding Route (Hard-Gated) */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute requireCompleteProfile={false}>
            {user?.profileComplete ? <Navigate to="/dashboard" replace /> : <OnboardingPage />}
          </ProtectedRoute>
        }
      />

      {/* Protected Routes (require login AND complete profile) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/scholarships"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <ScholarshipsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/eligible"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <Navigate to="/scholarships?status=eligible" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/scholarships/:id"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <ScholarshipDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <DocumentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/saved"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <SavedPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute requireCompleteProfile={true}>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Hidden Staff Portal & Guarded Admin Dashboard (noindex) */}
      <Route path="/admin-portal" element={<AdminPortalPage />} />
      <Route
        path="/admin"
        element={
          <AdminRouteGuard>
            {(adminDoc) => <AdminDashboardPage adminDoc={adminDoc} />}
          </AdminRouteGuard>
        }
      />
      <Route
        path="/admin/*"
        element={
          <AdminRouteGuard>
            {(adminDoc) => <AdminDashboardPage adminDoc={adminDoc} />}
          </AdminRouteGuard>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AppShell() {
  const location = useLocation();
  const { loadingAuth } = useApp();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <SplashScreen isReady={!loadingAuth} />
      {isAdminRoute ? (
        <AppRoutes />
      ) : (
        <div className="min-h-screen flex flex-col bg-background text-text transition-colors min-w-0 max-w-full">
          {/* Top Navbar */}
          <Navbar />

          {/* Main View Area */}
          <main className="flex-1 min-w-0 w-full">
            <AppRoutes />
          </main>

          {/* Bottom Tab Bar for Mobile */}
          <BottomTabBar />

          {/* Footer (desktop & mobile) */}
          <AppFooter />
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </LanguageProvider>
  );
}

function AppFooter() {
  const { isAuthenticated } = useApp();
  const { lang, t } = useI18n();
  const isEnglish = lang === 'en';

  return (
    <footer className="border-t border-border bg-surface pt-12 pb-24 md:pb-12 mt-auto transition-colors px-safe">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand & INDIA Tag */}
          <div className="space-y-3 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <BrandLogo sizeClass="w-8 h-8" radiusClass="rounded-lg" />
              <span className="font-display font-extrabold text-lg text-text">Yogya</span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-surface-subtle border border-border text-text-muted shrink-0 ${
                  isEnglish ? 'uppercase tracking-wider' : ''
                }`}
              >
                {t('brand.country')}
              </span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed break-words">
              {t('footer.brand_tagline')}
            </p>
            <p className="text-xs font-semibold text-primary-text">
              {t('footer.verified_schemes')}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3 min-w-0">
            <h2 className="text-sm font-bold text-text">{t('footer.col_quick_links')}</h2>
            <ul className="space-y-2 text-sm text-text-muted">
              {!isAuthenticated && (
                <li>
                  <Link to="/" className="inline-block py-1 hover:text-primary-text transition-colors">
                    {t('nav.home')}
                  </Link>
                </li>
              )}
              <li>
                <Link to="/scholarships" className="inline-block py-1 hover:text-primary-text transition-colors">
                  {t('nav.scholarships')}
                </Link>
              </li>
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to="/dashboard" className="inline-block py-1 hover:text-primary-text transition-colors">
                      {t('nav.dashboard')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/documents" className="inline-block py-1 hover:text-primary-text transition-colors">
                      {t('nav.documents')}
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="inline-block py-1 hover:text-primary-text transition-colors">
                      {t('nav.login')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="inline-block py-1 hover:text-primary-text transition-colors">
                      {t('nav.signup')}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Column 3: Official Resources */}
          <div className="space-y-3 min-w-0">
            <h2 className="text-sm font-bold text-text">{t('footer.col_resources')}</h2>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <a
                  href="https://scholarships.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 hover:text-primary-text transition-colors"
                >
                  {t('footer.res_nsp')}
                </a>
              </li>
              <li>
                <a
                  href="https://svmcm.wbhed.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 hover:text-primary-text transition-colors"
                >
                  {t('footer.res_svmcm')}
                </a>
              </li>
              <li>
                <a
                  href="https://oasis.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 hover:text-primary-text transition-colors"
                >
                  {t('footer.res_oasis')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-3 min-w-0">
            <h2 className="text-sm font-bold text-text">{t('footer.col_contact')}</h2>
            <ul className="space-y-2 text-sm text-text-muted break-words">
              <li>[ADDRESS]</li>
              <li>[PHONE]</li>
              <li>[EMAIL]</li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Scam Warning Bar */}
        <div className="pt-6 border-t border-border flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs sm:text-sm text-text-muted">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-primary-text transition-colors">
              {t('footer.privacy')}
            </Link>
            <Link to="/terms" className="hover:text-primary-text transition-colors">
              {t('footer.terms')}
            </Link>
            <span className="font-medium text-text">{t('footer.scam_warning')}</span>
          </div>

          <Link
            to="/admin-portal"
            rel="nofollow"
            className="text-xs text-text-muted/80 hover:text-text transition-colors shrink-0 self-start lg:self-auto"
          >
            Staff
          </Link>
        </div>
      </div>
    </footer>
  );
}
