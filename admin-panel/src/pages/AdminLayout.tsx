import React, { useMemo, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Inbox,
  Briefcase,
  Users,
  Palette,
  LogOut,
  Search,
  ChevronDown,
  Layers,
  Sparkles,
  Menu,
  X,
  PanelLeftClose,
  PanelLeft,
  ShieldCheck,
  Image as GalleryIcon,
  Settings as SettingsIcon,
  FileText,
  ArrowRight,
  ArrowLeft,
  Maximize,
  Pill,
  Building2,
  Download,
  WifiOff,
  Share,
  PlusSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRealtimeNotifications } from '../context/RealtimeNotificationsContext';
import { galleryService } from '../api/galleryService';
import { useAdminNetworkStatus, useAdminPwaInstall } from '../utils/pwaInstall';
import { CustomRoleDropdown } from '../components/common/CustomRoleDropdown';
import { AdminNotificationBell } from '../components/common/AdminNotificationBell';
import { LiveEnquiryToastStack } from '../components/common/LiveEnquiryToastStack';
import { useAppDispatch, useAppSelector } from '../store';
import {
  toggleSidebar,
  toggleMobileSidebar,
  setMobileSidebarOpen,
} from '../store/slices/uiSlice';
import {
  selectCurrentRole,
  selectEffectivePermissions,
  setSimulatedRole,
} from '../store/slices/authSlice';

export const AdminLayout: React.FC = () => {
  const { user: authContextUser, logout, isAuthenticated, isAuthReady } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [avatarImgError, setAvatarImgError] = useState(false);
  const userAvatarUrl = authContextUser?.profileImage
    ? galleryService.formatUrl(authContextUser.profileImage)
    : null;

  React.useEffect(() => {
    setAvatarImgError(false);
  }, [authContextUser?.profileImage]);

  const isSidebarCollapsed = useAppSelector((state) => state.ui.isSidebarCollapsed);
  const isMobileSidebarOpen = useAppSelector((state) => state.ui.isMobileSidebarOpen);
  const activeRole = useAppSelector(selectCurrentRole);
  const effectivePermissions = useAppSelector(selectEffectivePermissions);
  const { unreadCount } = useRealtimeNotifications();
  const isOnline = useAdminNetworkStatus();
  const {
    canPromptNative,
    canShowIosGuide,
    canInstallOrGuide,
    promptInstall,
  } = useAdminPwaInstall();
  const [isIosGuideOpen, setIsIosGuideOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');

  const mobileDetailHeader = useMemo(() => {
    const p = location.pathname;
    if (p === '/admin/products/new') return { title: 'Add Formulation', fallback: '/admin/products' };
    if (p === '/admin/products/visual-aid') return { title: 'Visual Aid Studio', fallback: '/admin/products' };
    if (p.startsWith('/admin/products/') && p !== '/admin/products/') {
      return { title: 'Product Details', fallback: '/admin/products' };
    }
    if (p === '/admin/categories') return { title: 'Categories & Divisions', fallback: '/admin/products' };
    if (p === '/admin/product-enquiries') return { title: 'Product Enquiries', fallback: '/admin/enquiries' };
    if (p === '/admin/stockist-enquiries') return { title: 'Stockist Enquiries', fallback: '/admin/enquiries' };
    if (p === '/admin/career-enquiries') return { title: 'Career Enquiries', fallback: '/admin/enquiries' };
    if (p === '/admin/gallery') return { title: 'Media Gallery', fallback: '/admin' };
    if (p === '/admin/cms') return { title: 'Website Content', fallback: '/admin' };
    if (p === '/admin/users') return { title: 'Users & Roles', fallback: '/admin' };
    if (p === '/admin/settings') return { title: 'Account Settings', fallback: '/admin' };
    return null;
  }, [location.pathname]);

  const handleMobileBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (mobileDetailHeader) {
      navigate(mobileDetailHeader.fallback);
    } else {
      navigate('/admin');
    }
  };

  const handleInstallAdminApp = () => {
    dispatch(setMobileSidebarOpen(false));
    if (canPromptNative) {
      void promptInstall();
      return;
    }
    if (canShowIosGuide) {
      setIsIosGuideOpen(true);
    }
  };

  const handleHeaderSearchSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter') return;
    const q = headerSearch.trim();
    if (!q) return;
    const targetRoute = location.pathname.includes('/enquir') ? '/admin/enquiries' : '/admin/products';
    navigate(`${targetRoute}?search=${encodeURIComponent(q)}`);
  };

  const [productsSubmenuOpen, setProductsSubmenuOpen] = useState(
    location.pathname.startsWith('/admin/products')
  );

  React.useEffect(() => {
    if (isAuthReady && !isAuthenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [isAuthReady, isAuthenticated, navigate]);

  // Close mobile sidebar on route change
  React.useEffect(() => {
    dispatch(setMobileSidebarOpen(false));
  }, [location.pathname, dispatch]);

  if (!isAuthReady || !isAuthenticated) return null;

  const isCurrent = (path: string, exact = false) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const hasPerm = (perm: string | string[]) => {
    if (activeRole === 'SUPER_ADMIN') return true;
    if (!effectivePermissions || effectivePermissions.length === 0) return false;
    if (effectivePermissions.includes('*')) return true;
    if (Array.isArray(perm)) {
      return perm.some((p) => effectivePermissions.includes(p));
    }
    return effectivePermissions.includes(perm);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100dvh', background: '#F8FAFC', width: '100%', overflowX: 'clip' }}>
      {/* Mobile Drawer Backdrop Overlay */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => dispatch(setMobileSidebarOpen(false))}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(3px)',
            zIndex: 998,
          }}
        />
      )}

      {/* 1. SIDEBAR (Collapsible Desktop + Slide-over Mobile) */}
      <aside
        style={{
          width: isSidebarCollapsed ? '80px' : '260px',
          background: '#FFFFFF',
          borderRight: '1.5px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
          overflowX: 'hidden',
          transition: 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.25s ease',
          zIndex: 999,
        }}
        className={`admin-sidebar ${isMobileSidebarOpen ? 'mobile-open' : ''}`}
      >
        <div>
          {/* Brand Logo Header & Collapse Toggle */}
          <div
            style={{
              padding: isSidebarCollapsed ? '20px 14px' : '24px 20px 16px',
              borderBottom: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
            }}
          >
            <Link
              to="/"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                overflow: 'hidden',
              }}
            >
              <img
                src="/images/zeal-logo.png"
                alt="Zeal Pharma"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  objectFit: 'contain',
                  boxShadow: '0 2px 8px rgba(104, 40, 220, 0.15)',
                  flexShrink: 0,
                }}
              />
              {!isSidebarCollapsed && (
                <div>
                  <div style={{ fontWeight: 800, color: '#0F172A', fontSize: '17px', lineHeight: 1.1 }}>
                    ZEAL PHARMA
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748B', fontWeight: 600 }}>
                    Better Health, Brighter Tomorrow.
                  </div>
                </div>
              )}
            </Link>

            {/* Desktop Collapse Toggle */}
            {!isSidebarCollapsed && (
              <button
                onClick={() => dispatch(toggleSidebar())}
                className="desktop-only"
                title="Collapse Sidebar"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PanelLeftClose size={18} />
              </button>
            )}

            {/* Mobile Close Button */}
            <button
              onClick={() => dispatch(setMobileSidebarOpen(false))}
              className="mobile-only"
              title="Close Menu"
              style={{
                background: '#F1F5F9',
                border: 'none',
                color: '#64748B',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* If Collapsed, show Expand button */}
          {isSidebarCollapsed && (
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <button
                onClick={() => dispatch(toggleSidebar())}
                title="Expand Sidebar"
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  color: '#6828DC',
                  cursor: 'pointer',
                  padding: '6px',
                  borderRadius: '8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PanelLeft size={18} />
              </button>
            </div>
          )}

          {/* Navigation Links with Role & Permission Guarding */}
          <nav style={{ padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {/* Dashboard */}
            {hasPerm('dashboard:view') && (
              <Link
                to="/admin"
                title="Dashboard"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: isCurrent('/admin', true) ? 700 : 500,
                  background: isCurrent('/admin', true) ? '#6828DC' : 'transparent',
                  color: isCurrent('/admin', true) ? '#FFFFFF' : '#475569',
                  transition: 'all 0.15s ease',
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                }}
              >
                <LayoutDashboard size={18} />
                {!isSidebarCollapsed && <span>Dashboard</span>}
              </Link>
            )}

            {/* Products (with Submenu) */}
            {hasPerm(['product:view', 'product:create']) && (
              <div>
                <button
                  onClick={() => {
                    if (isSidebarCollapsed) dispatch(toggleSidebar());
                    setProductsSubmenuOpen(!productsSubmenuOpen);
                  }}
                  title="Products"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: location.pathname.startsWith('/admin/products') ? 700 : 500,
                    background: location.pathname.startsWith('/admin/products') ? '#F5F3FF' : 'transparent',
                    color: location.pathname.startsWith('/admin/products') ? '#6828DC' : '#475569',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Package size={18} />
                    {!isSidebarCollapsed && <span>Products</span>}
                  </div>
                  {!isSidebarCollapsed && (
                    <ChevronDown
                      size={16}
                      style={{
                        transform: productsSubmenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                      }}
                    />
                  )}
                </button>

                {productsSubmenuOpen && !isSidebarCollapsed && (
                  <div style={{ paddingLeft: '40px', display: 'flex', flexDirection: 'column', gap: '2px', marginTop: '4px' }}>
                    <Link
                      to="/admin/products"
                      style={{
                        padding: '7px 10px',
                        fontSize: '13px',
                        borderRadius: '6px',
                        fontWeight: location.pathname === '/admin/products' ? 700 : 500,
                        color: location.pathname === '/admin/products' ? '#6828DC' : '#64748B',
                        background: location.pathname === '/admin/products' ? '#EDE9FE' : 'transparent',
                        textDecoration: 'none',
                      }}
                    >
                      All Products
                    </Link>
                    <Link
                      to="/admin/products/visual-aid"
                      style={{
                        padding: '7px 10px',
                        fontSize: '13px',
                        borderRadius: '6px',
                        fontWeight: location.pathname === '/admin/products/visual-aid' ? 700 : 500,
                        color: location.pathname === '/admin/products/visual-aid' ? '#6828DC' : '#64748B',
                        background: location.pathname === '/admin/products/visual-aid' ? '#EDE9FE' : 'transparent',
                        textDecoration: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>Visual Aid Studio</span>
                      <span
                        style={{
                          fontSize: '9px',
                          background: '#7C3AED',
                          color: '#FFFFFF',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          fontWeight: 800,
                        }}
                      >
                        A4
                      </span>
                    </Link>
                    {hasPerm('product:create') && (
                      <Link
                        to="/admin/products/new"
                        style={{
                          padding: '7px 10px',
                          fontSize: '13px',
                          borderRadius: '6px',
                          fontWeight: location.pathname === '/admin/products/new' ? 700 : 500,
                          color: location.pathname === '/admin/products/new' ? '#6828DC' : '#64748B',
                          background: location.pathname === '/admin/products/new' ? '#EDE9FE' : 'transparent',
                          textDecoration: 'none',
                        }}
                      >
                        Add Product
                      </Link>
                    )}
                    <Link
                      to="/admin/categories"
                      style={{
                        padding: '7px 10px',
                        fontSize: '13px',
                        borderRadius: '6px',
                        fontWeight: location.pathname === '/admin/categories' ? 700 : 500,
                        color: location.pathname === '/admin/categories' ? '#6828DC' : '#64748B',
                        background: location.pathname === '/admin/categories' ? '#EDE9FE' : 'transparent',
                        textDecoration: 'none',
                      }}
                    >
                      Categories & Divisions
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Standard Navigation Links */}
            {[
              { to: '/admin/enquiries', title: 'All Inquiries Pipeline', label: 'All Leads Pipeline', icon: Layers, perm: ['product_enquiry:view', 'stockist_enquiry:view', 'sales_enquiry:view'] },
              { to: '/admin/product-enquiries', title: 'Product Formulation Enquiries', label: 'Product Enquiries', icon: Pill, perm: 'product_enquiry:view' },
              { to: '/admin/stockist-enquiries', title: 'Stockist Distribution Enquiries', label: 'Stockist Enquiries', icon: Building2, perm: ['stockist_enquiry:view', 'sales_enquiry:view', 'franchise_enquiry:view'] },
              { to: '/admin/career-enquiries', title: 'Career Applications & ATS', label: 'Career Enquiries', icon: Briefcase, perm: ['job:view', 'application:view', 'career:view', 'hr:view'] },
              { to: '/admin/careers', title: 'Career Applications & Recruitment', label: 'Career Applications', icon: Briefcase, perm: ['job:view', 'application:view', 'career:view', 'hr:view'] },
              { to: '/admin/gallery', title: 'Media Gallery & Assets', label: 'Gallery', icon: GalleryIcon, perm: ['gallery:view', 'media:view'] },
              { to: '/admin/cms', title: 'Website Content', label: 'Website Content', icon: Palette, perm: 'cms:view' },
              { to: '/admin/users', title: 'Users & Roles', label: 'Users & Roles', icon: Users, perm: ['user:view', 'permission:assign'] },
              { to: '/admin/settings', title: 'Account Settings', label: 'Settings', icon: SettingsIcon, perm: null },
            ].map((item) => {
              if (item.perm && !hasPerm(item.perm as any)) return null;
              const active = isCurrent(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  title={item.title}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    fontSize: '14px',
                    fontWeight: active ? 700 : 500,
                    background: active ? '#6828DC' : 'transparent',
                    color: active ? '#FFFFFF' : '#475569',
                    textDecoration: 'none',
                    justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={18} />
                  {!isSidebarCollapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer matching Reference Screenshot */}
        <div>
          {!isSidebarCollapsed && (
            <div style={{ padding: '0 16px 16px' }}>
              <div
                style={{
                  backgroundImage: `linear-gradient(135deg, rgba(76, 29, 149, 0.45) 0%, rgba(104, 40, 220, 0.30) 100%), url('/images/quality-tomorrow-bg.jpg')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center right',
                  backgroundRepeat: 'no-repeat',
                  borderRadius: '16px',
                  padding: '18px 16px',
                  color: '#FFFFFF',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  boxShadow: '0 8px 22px rgba(104, 40, 220, 0.28)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                }}
              >
                <div style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  opacity: 0.95,
                  marginBottom: '4px',
                  textShadow: '0 1px 3px rgba(0, 0, 0, 0.4)',
                }}>
                  Quality
                </div>
                <div style={{
                  fontSize: '15px',
                  fontWeight: 800,
                  lineHeight: 1.2,
                  marginBottom: '14px',
                  textShadow: '0 2px 6px rgba(0, 0, 0, 0.45)',
                }}>
                  Drives<br />A Healthier<br />Tomorrow
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      color: '#6828DC',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 3px 8px rgba(0, 0, 0, 0.25)',
                    }}
                  >
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Profile Card in Sidebar */}
          <div
            className="mobile-only"
            style={{
              padding: '12px 14px',
              margin: '0 12px 8px',
              borderRadius: '12px',
              background: '#F8FAFC',
              border: '1.5px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: '#EDE9FE',
                border: '1.5px solid #DDD6FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {userAvatarUrl && !avatarImgError ? (
                <img
                  src={userAvatarUrl}
                  alt={authContextUser?.name || 'User'}
                  onError={() => setAvatarImgError(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(135deg, #6828DC 0%, #4F46E5 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '14px',
                  }}
                >
                  {(authContextUser?.name || 'U').charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {authContextUser?.name || 'Super Admin'}
              </span>
              <span
                style={{
                  fontSize: '9.5px',
                  color: '#6828DC',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  background: '#F3E8FF',
                  border: '1px solid #D8B4FE',
                  padding: '1px 6px',
                  borderRadius: '5px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  width: 'fit-content',
                  lineHeight: 1.2,
                }}
              >
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#10B981' }} />
                {typeof activeRole === 'object' && activeRole ? ((activeRole as any).name || (activeRole as any).code || 'SUPER_ADMIN') : (activeRole || 'SUPER_ADMIN')}
              </span>
            </div>
          </div>

          {/* Install Admin App (in Drawer when installable) */}
          {canInstallOrGuide && (
            <div style={{ padding: '0 12px 8px' }}>
              <button
                type="button"
                onClick={handleInstallAdminApp}
                className="admin-install-drawer-btn"
              >
                <Download size={16} />
                <span>Install Zeal Admin App</span>
              </button>
            </div>
          )}

          {/* Logout Button */}
          <div style={{ padding: '12px', borderTop: '1px solid #F1F5F9' }}>
            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: 600,
                color: '#EF4444',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
              }}
              title="Logout"
            >
              <LogOut size={18} />
              {!isSidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {!isOnline && (
          <div className="admin-offline-pill" role="status" aria-live="polite">
            <WifiOff size={13} />
            <span>Offline Mode • Reconnect for live leads</span>
          </div>
        )}

        {/* Top Header Bar */}
        <header className="admin-header">
          {/* Mobile Detail Back Header OR Hamburger + Logo + Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
            {mobileDetailHeader ? (
              <div className="mobile-only admin-mobile-detail-wrap">
                <button
                  type="button"
                  onClick={handleMobileBack}
                  className="admin-mobile-back-btn"
                  aria-label="Go Back"
                >
                  <ArrowLeft size={18} strokeWidth={2.3} />
                </button>
                <span className="admin-mobile-detail-title">{mobileDetailHeader.title}</span>
              </div>
            ) : (
              <>
                <button
                  onClick={() => dispatch(toggleMobileSidebar())}
                  className="mobile-only"
                  title="Open Navigation Menu"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#334155',
                    cursor: 'pointer',
                    padding: '5px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isMobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                {/* Mobile Brand Logo */}
                <Link
                  to="/admin"
                  className="mobile-only"
                  title="Zeal Pharma"
                  style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}
                >
                  <img
                    src="/images/zeal-logo.png"
                    alt="Zeal"
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      objectFit: 'contain',
                    }}
                  />
                </Link>
              </>
            )}

            {/* Search Input (desktop always; mobile on top tabs) */}
            <div className={`header-search-wrap ${mobileDetailHeader ? 'desktop-only' : ''}`}>
              <Search
                size={14}
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94A3B8',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                onKeyDown={handleHeaderSearchSubmit}
                placeholder="Search products or leads (Enter)..."
                className="header-search-input"
              />
            </div>
          </div>

          {/* Right Header: Install App (mobile), Role Simulator, Notification & Profile */}
          <div className="header-right-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            {canInstallOrGuide && !mobileDetailHeader && (
              <button
                type="button"
                onClick={handleInstallAdminApp}
                className="mobile-only admin-header-install-btn"
                title="Install Zeal Admin App"
                aria-label="Install Zeal Admin App"
              >
                <Download size={13} strokeWidth={2.4} />
                <span className="admin-header-install-text">App</span>
              </button>
            )}

            {/* Super Admin Role Simulator Dropdown */}
            <CustomRoleDropdown />

            {/* Live Realtime Notification Bell */}
            <AdminNotificationBell />

            {/* Profile Avatar & Info Stack */}
            <Link
              to="/admin/settings"
              title="Go to Account Profile & Settings"
              style={{ display: 'flex', alignItems: 'center', gap: '9px', flexShrink: 0, textDecoration: 'none', cursor: 'pointer' }}
            >
              <div
                className="header-avatar-circle"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#EDE9FE',
                  border: '1.5px solid #DDD6FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 1px 4px rgba(104, 40, 220, 0.12)',
                }}
              >
                {userAvatarUrl && !avatarImgError ? (
                  <img
                    src={userAvatarUrl}
                    alt={authContextUser?.name || 'User'}
                    onError={() => setAvatarImgError(true)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      background: 'linear-gradient(135deg, #6828DC 0%, #4F46E5 100%)',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '14px',
                    }}
                  >
                    {(authContextUser?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>

              {/* User Name on top, Role Pill directly underneath */}
              <div
                className="header-user-info-stack"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  gap: '2px',
                  lineHeight: 1.2,
                }}
              >
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 800,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    lineHeight: 1.2,
                    display: 'block',
                  }}
                >
                  {authContextUser?.name || 'Super Admin'}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: '#6828DC',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    background: '#F3E8FF',
                    border: '1px solid #D8B4FE',
                    padding: '1.5px 7px',
                    borderRadius: '6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    lineHeight: 1.2,
                    boxShadow: '0 1px 2px rgba(104, 40, 220, 0.08)',
                  }}
                >
                  <span
                    style={{
                      width: '5px',
                      height: '5px',
                      borderRadius: '50%',
                      backgroundColor: '#10B981',
                      display: 'inline-block',
                    }}
                  />
                  {typeof activeRole === 'object' && activeRole ? ((activeRole as any).name || (activeRole as any).code || 'SUPER_ADMIN') : (activeRole || 'SUPER_ADMIN')}
                </span>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="header-main-content">
          <Outlet />
        </main>

        {/* Mobile App Bottom Navigation Dock (<= 768px) */}
        <nav className="admin-mobile-bottom-nav" aria-label="Mobile Admin Navigation">
          {hasPerm('dashboard:view') && (
            <Link
              to="/admin"
              className={`admin-bottom-nav-item ${isCurrent('/admin', true) ? 'active' : ''}`}
            >
              <LayoutDashboard size={18} />
              <span>Home</span>
            </Link>
          )}
          {hasPerm(['product:view', 'product:create']) && (
            <Link
              to="/admin/products"
              className={`admin-bottom-nav-item ${isCurrent('/admin/products') || isCurrent('/admin/categories') ? 'active' : ''}`}
            >
              <Package size={18} />
              <span>Products</span>
            </Link>
          )}
          {hasPerm(['product_enquiry:view', 'stockist_enquiry:view', 'sales_enquiry:view']) && (
            <Link
              to="/admin/enquiries"
              className={`admin-bottom-nav-item ${isCurrent('/admin/enquiries') || isCurrent('/admin/product-enquiries') || isCurrent('/admin/stockist-enquiries') || isCurrent('/admin/career-enquiries') ? 'active' : ''}`}
            >
              <span style={{ position: 'relative', display: 'inline-flex' }}>
                <Inbox size={18} />
                {unreadCount > 0 && (
                  <span className="admin-bottom-nav-badge">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </span>
              <span>Leads</span>
            </Link>
          )}
          {hasPerm(['job:view', 'application:view', 'career:view', 'hr:view']) && (
            <Link
              to="/admin/careers"
              className={`admin-bottom-nav-item ${isCurrent('/admin/careers') ? 'active' : ''}`}
            >
              <Briefcase size={18} />
              <span>Careers</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => dispatch(toggleMobileSidebar())}
            className={`admin-bottom-nav-item ${isMobileSidebarOpen ? 'active' : ''}`}
          >
            <Menu size={18} />
            <span>Menu</span>
          </button>
        </nav>
      </div>

      {isIosGuideOpen && (
        <div
          className="admin-ios-backdrop"
          role="presentation"
          onClick={() => setIsIosGuideOpen(false)}
        >
          <div
            className="admin-ios-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Install Zeal Admin on iPhone or iPad"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-ios-handle" aria-hidden="true" />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src="/apple-touch-icon.png"
                  alt="Zeal Admin"
                  style={{ width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #E2E8F0' }}
                />
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>Install Zeal Admin App</div>
                  <div style={{ fontSize: '11.5px', color: '#64748B' }}>iPhone / iPad Safari Guide</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsIosGuideOpen(false)}
                style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#F1F5F9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
              <div className="admin-ios-step">
                <span className="admin-ios-num">1</span>
                <span>Tap <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#6828DC' }}><Share size={13} /> Share</strong> in Safari&apos;s bottom bar</span>
              </div>
              <div className="admin-ios-step">
                <span className="admin-ios-num">2</span>
                <span>Tap <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#6828DC' }}><PlusSquare size={13} /> Add to Home Screen</strong></span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsIosGuideOpen(false)}
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px', borderRadius: '12px', fontWeight: 700 }}
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <LiveEnquiryToastStack />
    </div>
  );
};
