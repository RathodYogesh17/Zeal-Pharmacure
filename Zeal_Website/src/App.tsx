import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { AuthProvider } from './context/AuthContext';
import { EnquiryAuthProvider } from './context/EnquiryAuthContext';
import { TopBar } from './components/layout/TopBar';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { FranchiseEnquiryModal } from './components/modals/FranchiseEnquiryModal';
import { FloatingWhatsAppWidget } from './components/layout/FloatingWhatsAppWidget';
import { MobileAppBottomNav } from './components/layout/MobileAppBottomNav';

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CareerPage } from './pages/CareerPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { ContactPage } from './pages/ContactPage';
import { ProductVisualAidPage } from './pages/ProductVisualAidPage';
import { StockistEnquiryPage } from './pages/StockistEnquiryPage';
import { LegalPolicyPage } from './pages/LegalPolicyPage';
import { LEGAL_POLICIES } from './constants/legalPolicies';

// Customer Auth & Profile Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { UserProfilePage } from './pages/auth/UserProfilePage';

// Admin Portal Redirect to Dedicated Enterprise Portal
const ADMIN_PORTAL_URL = import.meta.env.VITE_ADMIN_PORTAL_URL || 'https://admin.zealpharmacure.com';

const AdminPortalRedirect: React.FC = () => {
  React.useEffect(() => {
    window.location.href = ADMIN_PORTAL_URL;
  }, []);
  return null;
};

import './App.css';

// Public Website Layout wrapper
const PublicLayout: React.FC = () => {
  return (
    <div className="app-wrapper">
      <TopBar />
      <Navbar />
      <div className="main-content">
        <Outlet />
      </div>
      <Footer />
      <MobileAppBottomNav />
      <FranchiseEnquiryModal />
      <FloatingWhatsAppWidget />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <BrowserRouter>
          <EnquiryAuthProvider>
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
              <Route path="products/:slug" element={<ProductDetailPage />} />
              <Route path="career" element={<CareerPage />} />
              <Route path="career/:slug" element={<JobDetailPage />} />
              <Route path="contact" element={<ContactPage />} />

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
            </Route>

            {/* Admin Portal Redirects */}
            <Route path="/admin" element={<AdminPortalRedirect />} />
            <Route path="/admin/*" element={<AdminPortalRedirect />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </EnquiryAuthProvider>
        </BrowserRouter>
      </SiteSettingsProvider>
    </AuthProvider>
  );
};

export default App;
