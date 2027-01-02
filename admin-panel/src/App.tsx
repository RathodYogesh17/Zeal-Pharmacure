import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { RealtimeNotificationsProvider } from './context/RealtimeNotificationsContext';
import { AdminLayout } from './pages/AdminLayout';
import { AppDialogHost, ZealLoader } from './components/common';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAuthReady } = useAuth();
  if (!isAuthReady) {
    return <SuspenseLoader />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
};

const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminProductsPage = lazy(() => import('./pages/AdminProductsPage').then(m => ({ default: m.AdminProductsPage })));
const AdminVisualAidPage = lazy(() => import('./pages/AdminVisualAidPage').then(m => ({ default: m.AdminVisualAidPage })));
const AdminAddProductPage = lazy(() => import('./pages/AdminAddProductPage').then(m => ({ default: m.AdminAddProductPage })));
const AdminProductDetailPage = lazy(() => import('./pages/AdminProductDetailPage').then(m => ({ default: m.AdminProductDetailPage })));
const AdminCategoriesPage = lazy(() => import('./pages/AdminCategoriesPage').then(m => ({ default: m.AdminCategoriesPage })));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminEnquiriesPage = lazy(() => import('./pages/AdminEnquiriesPage').then(m => ({ default: m.AdminEnquiriesPage })));
const AdminCareersPage = lazy(() => import('./pages/AdminCareersPage').then(m => ({ default: m.AdminCareersPage })));
const AdminCmsPage = lazy(() => import('./pages/AdminCmsPage').then(m => ({ default: m.AdminCmsPage })));
const AdminGalleryPage = lazy(() => import('./pages/AdminGalleryPage').then(m => ({ default: m.AdminGalleryPage })));
const AdminSettingsPage = lazy(() => import('./pages/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminNotFoundPage = lazy(() => import('./pages/AdminNotFoundPage').then(m => ({ default: m.AdminNotFoundPage })));

const SuspenseLoader: React.FC = () => (
  <div style={{ padding: '32px 20px', minHeight: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <ZealLoader
      title="Loading Interface"
      subtitle="Preparing enterprise workspace..."
      size="md"
    />
  </div>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <RealtimeNotificationsProvider>
          <BrowserRouter>
          <Suspense fallback={<SuspenseLoader />}>
            <Routes>
              {/* Login Routes */}
              <Route path="/login" element={<AdminLoginPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Admin Portal Protected Layout */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="products/visual-aid" element={<AdminVisualAidPage />} />
                <Route path="products/new" element={<AdminAddProductPage />} />
                <Route path="products/edit/:id" element={<AdminAddProductPage />} />
                <Route path="products/:id" element={<AdminProductDetailPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="enquiries" element={<AdminEnquiriesPage pageMode="all" />} />
                <Route path="product-enquiries" element={<AdminEnquiriesPage pageMode="product" />} />
                <Route path="stockist-enquiries" element={<AdminEnquiriesPage pageMode="franchise" />} />
                <Route path="career-enquiries" element={<AdminEnquiriesPage pageMode="career" />} />
                <Route path="careers" element={<AdminCareersPage />} />
                <Route path="gallery" element={<AdminGalleryPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="cms" element={<AdminCmsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
                <Route path="*" element={<AdminNotFoundPage />} />
              </Route>

              {/* Direct convenience routes (e.g. /products -> /admin/products) */}
              <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
              <Route path="/products" element={<Navigate to="/admin/products" replace />} />
              <Route path="/categories" element={<Navigate to="/admin/categories" replace />} />
              <Route path="/enquiries" element={<Navigate to="/admin/enquiries" replace />} />
              <Route path="/product-enquiries" element={<Navigate to="/admin/product-enquiries" replace />} />
              <Route path="/stockist-enquiries" element={<Navigate to="/admin/stockist-enquiries" replace />} />
              <Route path="/career-enquiries" element={<Navigate to="/admin/career-enquiries" replace />} />
              <Route path="/careers" element={<Navigate to="/admin/careers" replace />} />
              <Route path="/gallery" element={<Navigate to="/admin/gallery" replace />} />
              <Route path="/users" element={<Navigate to="/admin/users" replace />} />
              <Route path="/cms" element={<Navigate to="/admin/cms" replace />} />
              <Route path="/settings" element={<Navigate to="/admin/settings" replace />} />

              {/* Root redirect to /admin */}
              <Route path="/" element={<Navigate to="/admin" replace />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <AppDialogHost />
        </RealtimeNotificationsProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  );
};

export default App;
