import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { SiteSettingsProvider, useSiteSettings } from './context/SiteSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { EnquiryAuthProvider } from './context/EnquiryAuthContext';
import { TopBar } from './components/layout/TopBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { MobileAppBottomNav } from './components/layout/MobileAppBottomNav';
import { AppDialogHost, PageLoader, HighIntentComparisonNudge } from './components/common';
import { useGlobalScrollReveal } from './utils/scrollReveal';
import { initAnalytics, trackPageView } from './utils/analytics';

// Heavy interactive modals/widgets loaded lazily so initial / bundle stays ultra-fast
const FranchiseEnquiryModal = lazy(() =>
  import('./components/modals/FranchiseEnquiryModal').then((m) => ({ default: m.FranchiseEnquiryModal }))
);
const FloatingWhatsAppWidget = lazy(() =>
  import('./components/layout/FloatingWhatsAppWidget').then((m) => ({ default: m.FloatingWhatsAppWidget }))
);

// Home Page loads eagerly for instant FCP/LCP; secondary routes are code-split
import { HomePage } from './pages/HomePage';
import { LEGAL_POLICIES } from './constants/legalPolicies';

const LEGAL_POLICY_PATHS = new Set(LEGAL_POLICIES.map((p) => p.path));

const getRouteTransitionKey = (pathname: string): string => {
  if (LEGAL_POLICY_PATHS.has(pathname)) return '/__legal-policy__';
  return pathname;
};

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const CareerPage = lazy(() => import('./pages/CareerPage').then((m) => ({ default: m.CareerPage })));
const JobDetailPage = lazy(() => import('./pages/JobDetailPage').then((m) => ({ default: m.JobDetailPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const ProductVisualAidPage = lazy(() => import('./pages/ProductVisualAidPage').then((m) => ({ default: m.ProductVisualAidPage })));
const StockistEnquiryPage = lazy(() => import('./pages/StockistEnquiryPage'));
const SeoLandingPage = lazy(() => import('./pages/SeoLandingPage').then((m) => ({ default: m.SeoLandingPage })));
const GuidesPage = lazy(() => import('./pages/GuidesPage').then((m) => ({ default: m.GuidesPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const LegalPolicyPage = lazy(() => import('./pages/LegalPolicyPage').then((m) => ({ default: m.LegalPolicyPage })));

// Customer Auth & Profile Pages (lazy)
const LoginPage = lazy(() => import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const UserProfilePage = lazy(() => import('./pages/auth/UserProfilePage').then((m) => ({ default: m.UserProfilePage })));

// Admin Portal Redirect to Dedicated Enterprise Portal
const ADMIN_PORTAL_URL = import.meta.env.VITE_ADMIN_PORTAL_URL || 'https://admin.zealpharmacure.com';

const AdminPortalRedirect: React.FC = () => {
  React.useEffect(() => {
    window.location.href = ADMIN_PORTAL_URL;
  }, []);
  return null;
};

import './App.css';

const LazyFranchiseModalHost: React.FC = () => {
  const { isFranchiseModalOpen } = useSiteSettings();
  if (!isFranchiseModalOpen) return null;
  return (
    <Suspense fallback={null}>
      <FranchiseEnquiryModal />
    </Suspense>
  );
};

// Public Website Layout wrapper
const PublicLayout: React.FC = () => {
  const location = useLocation();
  const mainContentRef = useRef<HTMLDivElement>(null);
  const transitionKey = getRouteTransitionKey(location.pathname);

  // Smooth scroll-to-top on route change (preserving hash anchors & in-page policy tab switches)
  useEffect(() => {
    const state = location.state as { fromPolicyNav?: boolean } | null;
    if (state?.fromPolicyNav || location.hash) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname, location.hash, location.state]);

  // Unified scroll reveal across all sections & async-loaded content on every page
  useGlobalScrollReveal(location.pathname, mainContentRef);

  useEffect(() => {
    initAnalytics();
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  return (
    <div className="app-wrapper">
      <div key={location.pathname} className="zp-route-progress" aria-hidden="true" />
      <TopBar />
      <Navbar />
      <div ref={mainContentRef} className="main-content">
        <div key={transitionKey} className="zp-page-stage">
          <Suspense fallback={<PageLoader title="Loading page..." minHeight="65vh" />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
      <Footer />
      <MobileAppBottomNav />
      <HighIntentComparisonNudge />
      <LazyFranchiseModalHost />
      <Suspense fallback={null}>
        <FloatingWhatsAppWidget />
      </Suspense>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <BrowserRouter>
          <EnquiryAuthProvider>
            <Suspense fallback={<PageLoader title="Loading..." minHeight="80vh" />}>
              <Routes>
            {/* Dedicated Standalone Scientific Visual Aid Studio (Print-optimized, borderless A4) */}
            <Route path="/products/:slug/visual-aid" element={<ProductVisualAidPage />} />
            {/* Dedicated public landing page for stockist campaign traffic */}
            <Route path="/stockist-enquiry" element={<StockistEnquiryPage />} />

            {/* Public Website Routes */}
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="products/category/:categorySlug" element={<ProductsPage />} />
              <Route path="products/:slug" element={<ProductDetailPage />} />
              <Route path="career" element={<CareerPage />} />
              <Route path="career/:slug" element={<JobDetailPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="stockist/:regionSlug" element={<SeoLandingPage kind="stockist" />} />
              <Route path="medicines/:therapySlug" element={<SeoLandingPage kind="therapy" />} />
              <Route path="guides" element={<GuidesPage />} />
              <Route path="guides/:guideSlug" element={<GuidesPage />} />

              {/* Legal, Compliance & Policy Pages (shared persistent layout for instant smooth transitions) */}
              <Route element={<LegalPolicyPage />}>
                {LEGAL_POLICIES.map((policy) => (
                  <Route
                    key={policy.key}
                    path={policy.path.replace(/^\//, '')}
                    element={null}
                  />
                ))}
              </Route>

              {/* Customer Authentication & Profile */}
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
              <Route path="profile" element={<UserProfilePage />} />

              {/* Branded 404 Page inside PublicLayout */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Portal Redirects */}
            <Route path="/admin" element={<AdminPortalRedirect />} />
            <Route path="/admin/*" element={<AdminPortalRedirect />} />
          </Routes>
            </Suspense>
            <AppDialogHost />
          </EnquiryAuthProvider>
        </BrowserRouter>
      </SiteSettingsProvider>
    </AuthProvider>
  );
};

export default App;
