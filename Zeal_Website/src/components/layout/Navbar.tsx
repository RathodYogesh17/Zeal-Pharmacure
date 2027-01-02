import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Share2, Download, Check, Menu, X, User as UserIcon, LogOut, ChevronDown, ShieldCheck, ExternalLink, ChevronRight, Building2, MessageSquare, Phone, Home, Info, Pill, Briefcase, Send } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useAuth } from '../../context/AuthContext';
import { usePwaInstall } from '../../utils/pwaInstall';
import { UserAvatar } from '../common';
import { GlobalProductSearchBar } from '../common/GlobalProductSearchBar';

export const Navbar: React.FC = () => {
  const { settings, openFranchiseModal, productCount } = useSiteSettings();
  const { user, isAuthenticated, logout } = useAuth();
  const { canPromptNative, canShowIosGuide, canInstallOrGuide, promptInstall } = usePwaInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [enquiryChooserOpen, setEnquiryChooserOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const mobileDetailHeader = useMemo(() => {
    const p = location.pathname;
    if (p.startsWith('/products/category/')) {
      return { title: 'Medicine Category', fallback: '/products', canShare: true };
    }
    if (p.startsWith('/products/') && p !== '/products/') {
      return { title: 'Formulation Details', fallback: '/products', canShare: true };
    }
    if (p.startsWith('/career/') && p !== '/career/') {
      return { title: 'Opening Details', fallback: '/career', canShare: true };
    }
    if (p === '/guides' || p.startsWith('/guides/')) {
      return { title: p === '/guides' ? 'Pharma Guides' : 'Medical Guide', fallback: '/', canShare: true };
    }
    if (p.startsWith('/stockist/')) {
      return { title: 'Stockist Network', fallback: '/stockist-enquiry', canShare: true };
    }
    if (p.startsWith('/medicines/')) {
      return { title: 'Therapy Portfolio', fallback: '/products', canShare: true };
    }
    if (p === '/stockist-enquiry') {
      return { title: 'Stockist Enquiry', fallback: '/', canShare: false };
    }
    if (p === '/profile') {
      return { title: 'My Account', fallback: '/', canShare: false };
    }
    if (p === '/login' || p === '/register' || p === '/forgot-password') {
      return { title: p === '/register' ? 'Create Account' : p === '/forgot-password' ? 'Reset Password' : 'Sign In', fallback: '/', canShare: false };
    }
    return null;
  }, [location.pathname]);

  const handleMobileBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else if (mobileDetailHeader) {
      navigate(mobileDetailHeader.fallback);
    } else {
      navigate('/');
    }
  };

  const handleMobileShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = document.title || 'Zeal Pharmacure';
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch {
        // user cancelled share sheet
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleMobileInstallClick = () => {
    if (canPromptNative) {
      void promptInstall();
      return;
    }
    if (canShowIosGuide) {
      window.dispatchEvent(new Event('zp-open-ios-install-guide'));
    }
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { name: 'Products', path: '/products' },
    { name: 'Careers', path: '/career' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  // Close user dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close enquiry chooser modal on Escape key
  useEffect(() => {
    if (!enquiryChooserOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEnquiryChooserOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enquiryChooserOpen]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header
      className="zp-site-header"
      style={{
        background: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        boxShadow: '0 2px 14px rgba(15, 23, 42, 0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        borderBottom: '1px solid #F1F5F9',
        transition: 'box-shadow 0.25s ease, background-color 0.25s ease',
      }}
    >
      <div className={`container zp-navbar-inner ${mobileDetailHeader ? 'has-mobile-detail-bar' : ''}`} style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
      }}>
        {/* Native Mobile App Detail Back Bar (<= 768px on inner screens only) */}
        {mobileDetailHeader && (
          <div className="zp-mobile-detail-nav">
            <button
              type="button"
              onClick={handleMobileBack}
              className="zp-mobile-back-btn"
              aria-label="Go Back"
            >
              <ArrowLeft size={19} strokeWidth={2.3} />
            </button>
            <div className="zp-mobile-detail-title">{mobileDetailHeader.title}</div>
          </div>
        )}

        {/* Brand Logo */}
        <Link to="/" className={`zp-navbar-brand ${mobileDetailHeader ? 'zp-hide-when-detail-mobile' : ''}`} style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', minWidth: 0 }}>
          <div
            className="zp-navbar-logo-box"
            style={{
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <img
              src={settings.logoUrl || '/images/zeal-logo.png'}
              alt={settings.companyName || 'Zeal Pharmacure'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
              }}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/images/zeal-logo.png';
              }}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="zp-navbar-brand-title" style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              letterSpacing: '-0.5px',
              color: '#1E293B',
              lineHeight: 1.1,
            }}>
              <span style={{ color: '#7C3AED' }}>ZEAL</span> PHARMACURE
            </div>
            <div className="zp-navbar-brand-tagline" style={{
              fontWeight: 600,
              color: '#64748B',
              textTransform: 'uppercase',
            }}>
              {settings.tagline || 'Innovating Healthcare'}
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '32px' }} className="hide-mobile">
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                fontSize: '15px',
                fontWeight: isActive(link.path) ? 700 : 500,
                color: isActive(link.path) ? '#7C3AED' : '#334155',
                position: 'relative',
                padding: '8px 0',
                textDecoration: 'none',
              }}
            >
              {link.name}
              {isActive(link.path) && (
                <span style={{
                  position: 'absolute',
                  bottom: '0',
                  left: '0',
                  right: '0',
                  height: '2.5px',
                  background: '#7C3AED',
                  borderRadius: '999px',
                }} />
              )}
            </Link>
          ))}
        </nav>

        {/* Right CTA Area */}
        <div className="zp-navbar-actions" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>

          {/* User Profile / Auth Button */}
          {isAuthenticated && user ? (
            <div style={{ position: 'relative' }} ref={userMenuRef} className="hide-mobile">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                  padding: '5px 12px 5px 6px',
                  borderRadius: '999px',
                  background: userMenuOpen ? '#F3E8FF' : '#FAF5FF',
                  border: '1.5px solid #DDD6FE',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: userMenuOpen ? '0 4px 12px rgba(124, 58, 237, 0.15)' : 'none',
                }}
                title={user.name}
              >
                {/* Gmail-style Avatar (Image if available, else 1st character) */}
                <UserAvatar
                  image={user.profileImage}
                  name={user.name}
                  size={32}
                  fontSize={14}
                  showBadge={true}
                  badgeColor="#10B981"
                />
                <span style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#4C1D95',
                  maxWidth: '120px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown
                  size={14}
                  color="#7C3AED"
                  style={{
                    transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </button>

              {/* User Dropdown - Modern Executive Purple Theme Design */}
              {userMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 12px)',
                    width: '305px',
                    background: '#FFFFFF',
                    borderRadius: '24px',
                    boxShadow: '0 24px 48px -12px rgba(124, 58, 237, 0.24), 0 4px 16px rgba(0, 0, 0, 0.04)',
                    border: '1.5px solid #EDE9FE',
                    padding: 0,
                    zIndex: 100,
                    overflow: 'hidden',
                    animation: 'fadeInScale 0.18s ease-out',
                  }}
                >
                  {/* Account Header Banner */}
                  <div
                    style={{
                      position: 'relative',
                      background: 'linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 50%, #EDE9FE 100%)',
                      padding: '22px 20px 18px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      borderBottom: '1px solid #EDE9FE',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Ambient subtle glow orb */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '-30px',
                        right: '-30px',
                        width: '110px',
                        height: '110px',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(124, 58, 237, 0.18) 0%, transparent 70%)',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Avatar with purple drop glow */}
                    <div
                      style={{
                        marginBottom: '10px',
                        borderRadius: '50%',
                        boxShadow: '0 6px 18px rgba(124, 58, 237, 0.22)',
                      }}
                    >
                      <UserAvatar
                        image={user.profileImage}
                        name={user.name}
                        size={64}
                        fontSize={26}
                        border="3px solid #FFFFFF"
                        showBadge={true}
                      />
                    </div>

                    <div
                      style={{
                        fontSize: '15.5px',
                        fontWeight: 900,
                        color: '#1E1B4B',
                        maxWidth: '250px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                      }}
                    >
                      {user.name}
                    </div>

                    <div
                      style={{
                        fontSize: '12px',
                        color: '#6B7280',
                        fontWeight: 500,
                        maxWidth: '250px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        marginTop: '2px',
                      }}
                    >
                      {user.email}
                    </div>

                    {/* Role badge */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginTop: '8px',
                        padding: '3px 12px',
                        borderRadius: '999px',
                        background: '#FFFFFF',
                        color: '#7C3AED',
                        fontSize: '10.5px',
                        fontWeight: 800,
                        border: '1px solid #DDD6FE',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        boxShadow: '0 2px 6px rgba(124, 58, 237, 0.08)',
                      }}
                    >
                      <ShieldCheck size={12} style={{ color: '#7C3AED' }} />
                      <span>{user.role || 'Member'}</span>
                    </div>

                    {/* Manage Account Purple Button */}
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        marginTop: '14px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '10px 18px',
                        borderRadius: '999px',
                        border: 'none',
                        background: 'linear-gradient(135deg, #7C3AED 0%, #7C3AED 100%)',
                        color: '#FFFFFF',
                        fontSize: '12.5px',
                        fontWeight: 800,
                        textDecoration: 'none',
                        boxShadow: '0 6px 18px -3px rgba(124, 58, 237, 0.45)',
                        width: '100%',
                        boxSizing: 'border-box',
                        transition: 'all 0.2s ease',
                        fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = '0 8px 22px -2px rgba(124, 58, 237, 0.6)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'none';
                        e.currentTarget.style.boxShadow = '0 6px 18px -3px rgba(124, 58, 237, 0.45)';
                      }}
                    >
                      <UserIcon size={14} />
                      <span>Manage Your Account</span>
                    </Link>
                  </div>

                  {/* Menu Options Section */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px 14px' }}>
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '12px',
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#FAF5FF')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '10px',
                            background: '#F5F3FF',
                            border: '1px solid #EDE9FE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#7C3AED',
                            flexShrink: 0,
                          }}
                        >
                          <UserIcon size={16} />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', lineHeight: 1.2 }}>
                            View Profile Page
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            Account settings &amp; status
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={14} color="#C4B5FD" />
                    </Link>

                    <Link
                      to="/products"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '12px',
                        textDecoration: 'none',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#FAF5FF')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '10px',
                            background: '#F5F3FF',
                            border: '1px solid #EDE9FE',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#7C3AED',
                            flexShrink: 0,
                          }}
                        >
                          <ExternalLink size={15} />
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E293B', lineHeight: 1.2 }}>
                            Browse Products
                          </div>
                          <div style={{ fontSize: '11px', color: '#64748B' }}>
                            {productCount}+ formulations catalog
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={14} color="#C4B5FD" />
                    </Link>

                    <div style={{ height: '1px', background: '#F1F5F9', margin: '4px 0' }} />

                    <button
                      onClick={handleLogout}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: '12px',
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#FEF2F2')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '10px',
                          background: '#FEF2F2',
                          border: '1px solid #FEE2E2',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#DC2626',
                          flexShrink: 0,
                        }}
                      >
                        <LogOut size={15} />
                      </div>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#DC2626', lineHeight: 1.2 }}>
                          Sign Out
                        </div>
                        <div style={{ fontSize: '11px', color: '#991B1B' }}>
                          End current session
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '999px',
                border: '1.5px solid #E2E8F0',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: '13.5px',
                fontWeight: 700,
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
              className="hide-mobile"
            >
              <UserIcon size={15} color="#7C3AED" />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setEnquiryChooserOpen(true)}
            className="btn btn-primary zp-navbar-enquire-btn"
            style={{
              fontWeight: 700,
              borderRadius: '999px',
              whiteSpace: 'nowrap',
            }}
          >
            <span>Enquire Now</span>
            <ArrowRight size={15} />
          </button>

          {mobileDetailHeader?.canShare && (
            <button
              type="button"
              onClick={() => { void handleMobileShare(); }}
              className="zp-mobile-share-btn"
              aria-label="Share page link"
              title="Share"
            >
              {copiedShare ? <Check size={17} color="#059669" /> : <Share2 size={17} />}
            </button>
          )}

          {canInstallOrGuide && !mobileDetailHeader && (
            <button
              type="button"
              onClick={handleMobileInstallClick}
              className="zp-mobile-getapp-btn"
              aria-label="Install Zeal Pharma App"
              title="Install App"
            >
              <Download size={14} strokeWidth={2.4} />
              <span className="zp-mobile-getapp-label">App</span>
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              color: '#334155',
              cursor: 'pointer',
            }}
            className="show-mobile zp-mobile-menu-btn"
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Sticky Mobile/Tablet Product Search + 1-Tap Call Bar (<= 768px) */}
      <GlobalProductSearchBar />

      {/* Mobile Menu Half-Screen Shutter Dropdown */}
      <div
        className={`zp-mobile-drawer-backdrop ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <div
        className={`zp-mobile-drawer-shell ${mobileMenuOpen ? 'is-open' : ''} ${isAuthenticated && user ? 'has-auth-logout' : ''}`}
        aria-hidden={!mobileMenuOpen}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div className="zp-mobile-drawer-clip">
          <nav
            aria-label="Mobile Quick Menu"
            className="zp-mobile-drawer zp-mobile-fab-menu"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 1. Profile / Account Circular Item (Avatar if available, else email first letter) */}
            {isAuthenticated && user ? (
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={`zp-fab-menu-row zp-fab-row-profile ${isActive('/profile') ? 'is-active' : ''}`}
                aria-label="Profile"
                title={user.name || user.email || 'Profile'}
              >
                <span className="zp-fab-menu-circle is-avatar">
                  <UserAvatar
                    image={user.profileImage}
                    name={user.email || user.name}
                    size={36}
                    fontSize={14}
                    showBadge={true}
                    style={{ width: '100%', height: '100%' }}
                  />
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={`zp-fab-menu-row zp-fab-row-profile ${isActive('/login') ? 'is-active' : ''}`}
                aria-label="Sign In"
                title="Sign In / Register"
              >
                <span className="zp-fab-menu-circle is-accent">
                  <UserIcon size={16} strokeWidth={2.2} />
                </span>
              </Link>
            )}

            {/* 2. One-by-One Navigation Column (Items already in <=768px Bottom Nav auto-hide on <=768px) */}
            {navLinks.map((link) => {
              const active = isActive(link.path);
              const isInBottomNav = link.path !== '/career';
              const NavIcon =
                link.path === '/'
                  ? Home
                  : link.path === '/about'
                    ? Info
                    : link.path === '/products'
                      ? Pill
                      : link.path === '/career'
                        ? Briefcase
                        : Phone;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`zp-fab-menu-row ${isInBottomNav ? 'zp-fab-hide-when-bottom-nav' : 'zp-fab-row-career'} ${active ? 'is-active' : ''}`}
                  aria-label={link.name}
                  title={link.name}
                >
                  <span className={`zp-fab-menu-circle ${active ? 'is-active' : ''}`}>
                    <NavIcon size={16} strokeWidth={active ? 2.4 : 2} />
                  </span>
                </Link>
              );
            })}

            {/* 3. Enquire Floating Icon (visible on 769px-900px; <=768px already has Enquire in Bottom Nav) */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setEnquiryChooserOpen(true);
              }}
              className="zp-fab-menu-row zp-fab-hide-when-bottom-nav"
              aria-label="Enquire Now"
              title="Enquire Now"
            >
              <span className="zp-fab-menu-circle is-accent">
                <Send size={15} strokeWidth={2.2} />
              </span>
            </button>

            {/* 4. Sign Out Icon (when signed in) */}
            {isAuthenticated && user && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="zp-fab-menu-row zp-fab-row-logout is-danger"
                aria-label="Log Out"
                title="Log Out"
              >
                <span className="zp-fab-menu-circle is-danger">
                  <LogOut size={15} strokeWidth={2.2} />
                </span>
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Enquiry Selection Modal (Prioritizes Stockist & Distributor Enquiries) */}
      {enquiryChooserOpen && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="zp-enquiry-chooser-title"
          onClick={() => setEnquiryChooserOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 3000,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            overflowY: 'auto',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
              maxHeight: 'calc(100dvh - 32px)',
              overflowY: 'auto',
              background: '#FFFFFF',
              borderRadius: '22px',
              border: '1.5px solid #DDD6FE',
              boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)',
            }}
          >
            <div
              style={{
                padding: '20px 24px 16px',
                borderBottom: '1px solid #F1F5F9',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#7C3AED',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    marginBottom: '4px',
                    fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                  }}
                >
                  Zeal Pharmacure • Enquiry Desk
                </div>
                <h3
                  id="zp-enquiry-chooser-title"
                  style={{
                    margin: 0,
                    fontSize: '20px',
                    fontWeight: 800,
                    color: '#0F172A',
                    fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                  }}
                >
                  How would you like to enquire?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryChooserOpen(false)}
                aria-label="Close enquiry selection"
                style={{
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '6px',
                  color: '#64748B',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Priority Option: Stockist / Distributor Enquiry */}
              <button
                type="button"
                onClick={() => {
                  setEnquiryChooserOpen(false);
                  openFranchiseModal();
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '18px',
                  borderRadius: '16px',
                  border: '1.5px solid #7C3AED',
                  background: 'linear-gradient(135deg, #FAF5FF 0%, #FFFFFF 100%)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                  boxShadow: '0 6px 18px rgba(124, 58, 237, 0.12)',
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #7C3AED 0%, #5218B8 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Building2 size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '15.5px', fontWeight: 800, color: '#0F172A', fontFamily: 'var(--font-heading, "Outfit", sans-serif)' }}>
                      Stockist &amp; Distributor Enquiry
                    </span>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 800,
                        background: '#7C3AED',
                        color: '#FFFFFF',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      Priority
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>
                    Apply for authorized stockist or pharmaceutical distribution partnerships in your territory.
                  </p>
                </div>
              </button>

              {/* Secondary Option: Product / General Contact Enquiry */}
              <button
                type="button"
                onClick={() => {
                  setEnquiryChooserOpen(false);
                  navigate('/contact#contact-form-section');
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '16px 18px',
                  borderRadius: '16px',
                  border: '1.5px solid #E2E8F0',
                  background: '#FFFFFF',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: '#F0FDF4',
                    border: '1px solid #BBF7D0',
                    color: '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <MessageSquare size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginBottom: '4px', fontFamily: 'var(--font-heading, "Outfit", sans-serif)' }}>
                    Product &amp; General Business Enquiry
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748B', lineHeight: 1.5 }}>
                    Connect with our Surat team for product availability, formulation details, or trade questions.
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Responsive styles for mobile navbar down to 280px */}
      <style>{`
        .zp-navbar-inner { height: 80px; }
        .zp-navbar-brand { gap: 12px; }
        .zp-navbar-logo-box { width: 48px; height: 48px; }
        .zp-navbar-brand-title { font-size: 22px; white-space: nowrap; }
        .zp-navbar-brand-tagline { font-size: 11px; letter-spacing: 1px; }
        .zp-navbar-actions { gap: 14px; }
        .zp-navbar-enquire-btn { padding: 11px 22px; font-size: 14.5px; }
        .zp-mobile-menu-btn { display: none; }
        .zp-mobile-detail-nav,
        .zp-mobile-share-btn,
        .zp-mobile-getapp-btn { display: none; }

        @media (max-width: 768px) {
          .zp-mobile-detail-nav {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
            flex: 1 1 auto;
          }
          .zp-hide-when-detail-mobile {
            display: none !important;
          }
          .zp-mobile-back-btn,
          .zp-mobile-share-btn {
            width: 36px;
            height: 36px;
            border-radius: 11px;
            border: 1px solid #E2E8F0;
            background: #F8FAFC;
            color: #0F172A;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            flex-shrink: 0;
            transition: transform 0.12s ease, background 0.15s ease;
          }
          .zp-mobile-back-btn:active,
          .zp-mobile-share-btn:active {
            transform: scale(0.92);
            background: #EDE9FE;
            color: #6D28D9;
          }
          .zp-mobile-detail-title {
            font-family: var(--font-heading, 'Outfit', sans-serif);
            font-size: 15.5px;
            font-weight: 800;
            color: #0F172A;
            letter-spacing: -0.2px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .zp-mobile-getapp-btn {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            height: 36px;
            padding: 0 11px;
            border-radius: 11px;
            background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
            color: #FFFFFF;
            font-size: 12px;
            font-weight: 800;
            border: none;
            box-shadow: 0 3px 10px rgba(109, 40, 217, 0.28);
            cursor: pointer;
            flex-shrink: 0;
            transition: transform 0.12s ease;
          }
          .zp-mobile-getapp-btn:active {
            transform: scale(0.94);
          }
          .zp-navbar-inner.has-mobile-detail-bar {
            height: 54px !important;
          }
          .zp-navbar-inner.has-mobile-detail-bar .zp-navbar-enquire-btn {
            display: none !important;
          }
        }
        @media (max-width: 360px) {
          .zp-mobile-getapp-label { display: none; }
          .zp-mobile-getapp-btn { padding: 0 10px; }
        }

        .zp-mobile-drawer-backdrop {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          height: 100vh;
          background: transparent;
          z-index: 998;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
        }
        .zp-mobile-drawer-backdrop.is-open {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }

        .zp-mobile-drawer-shell {
          position: absolute;
          top: calc(100% + 8px);
          right: 12px;
          left: auto;
          z-index: 1003;
          visibility: hidden;
          pointer-events: none;
          transition: visibility 0s linear 0.45s;
        }
        .zp-mobile-drawer-shell.is-open {
          visibility: visible;
          pointer-events: auto;
          transition: visibility 0s linear 0s;
        }
        .zp-mobile-drawer-clip {
          overflow: visible;
        }
        .zp-mobile-drawer.zp-mobile-fab-menu {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 2px;
        }
        .zp-fab-menu-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          text-decoration: none;
          opacity: 0;
          transform: translateX(34px) scale(0.72);
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.18s ease;
        }
        /* Smooth reverse cascade (bottom-to-top) when closing */
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(1) { transition-delay: 0ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(2) { transition-delay: 35ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(3) { transition-delay: 70ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(4) { transition-delay: 105ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(5) { transition-delay: 140ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(6) { transition-delay: 175ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(7) { transition-delay: 210ms; }
        .zp-mobile-drawer-shell:not(.is-open) .zp-fab-menu-row:nth-last-child(8) { transition-delay: 245ms; }

        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row {
          opacity: 1;
          transform: translateX(0) scale(1);
        }
        /* Smooth forward cascade (top-to-bottom) when opening */
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(1) { transition-delay: 0ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(2) { transition-delay: 40ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(3) { transition-delay: 80ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(4) { transition-delay: 120ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(5) { transition-delay: 160ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(6) { transition-delay: 200ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(7) { transition-delay: 240ms; }
        .zp-mobile-drawer-shell.is-open .zp-fab-menu-row:nth-child(8) { transition-delay: 280ms; }
        .zp-fab-menu-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #FFFFFF;
          color: #475569;
          border: 1.5px solid #E2E8F0;
          box-shadow: 0 6px 16px rgba(15, 23, 42, 0.18);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .zp-fab-menu-row:active .zp-fab-menu-circle {
          transform: scale(0.93);
        }
        .zp-fab-menu-circle.is-active,
        .zp-fab-menu-circle.is-accent {
          background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
          color: #FFFFFF;
          border-color: #FFFFFF;
          box-shadow: 0 6px 18px rgba(124, 58, 237, 0.42);
        }
        .zp-fab-menu-circle.is-avatar {
          padding: 0;
          border: 2px solid #FFFFFF;
          overflow: visible;
          background: transparent;
        }
        .zp-fab-menu-circle.is-danger {
          background: #EF4444;
          color: #FFFFFF;
          border-color: #FFFFFF;
          box-shadow: 0 6px 16px rgba(239, 68, 68, 0.36);
        }

        @media (max-width: 900px) {
          .hide-mobile { display: none !important; }
          .show-mobile.zp-mobile-menu-btn {
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            width: 40px;
            height: 40px;
            padding: 6px;
            border-radius: 10px;
            border: 1px solid #E2E8F0;
            background: #F8FAFC;
          }
          .show-mobile { display: inline-flex !important; }
        }
        @media (min-width: 901px) {
          .show-mobile { display: none !important; }
          .zp-mobile-drawer-shell,
          .zp-mobile-drawer-backdrop { display: none !important; }
        }
        @media (max-width: 768px) {
          .zp-fab-hide-when-bottom-nav {
            display: none !important;
          }
          .zp-mobile-drawer-shell.is-open .zp-fab-row-profile { transition-delay: 0ms !important; }
          .zp-mobile-drawer-shell.is-open .zp-fab-row-career { transition-delay: 45ms !important; }
          .zp-mobile-drawer-shell.is-open .zp-fab-row-logout { transition-delay: 90ms !important; }

          .zp-mobile-drawer-shell:not(.is-open) .zp-fab-row-career { transition-delay: 0ms !important; }
          .zp-mobile-drawer-shell:not(.is-open) .zp-fab-row-profile { transition-delay: 45ms !important; }

          .zp-mobile-drawer-shell.has-auth-logout:not(.is-open) .zp-fab-row-logout { transition-delay: 0ms !important; }
          .zp-mobile-drawer-shell.has-auth-logout:not(.is-open) .zp-fab-row-career { transition-delay: 45ms !important; }
          .zp-mobile-drawer-shell.has-auth-logout:not(.is-open) .zp-fab-row-profile { transition-delay: 90ms !important; }
        }
        @media (max-width: 480px) {
          .zp-navbar-inner { height: 68px; gap: 8px !important; }
          .zp-navbar-brand { gap: 8px; }
          .zp-navbar-logo-box { width: 38px; height: 38px; }
          .zp-navbar-brand-title { font-size: 15.5px; letter-spacing: -0.4px !important; }
          .zp-navbar-brand-tagline {
            font-size: 8.5px;
            letter-spacing: 0.4px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .zp-navbar-actions { gap: 8px; }
          .zp-navbar-enquire-btn { padding: 7px 11px !important; font-size: 12px !important; gap: 4px !important; }
          .zp-mobile-menu-btn { width: 38px !important; height: 38px !important; }
          .zp-mobile-drawer-shell { right: 10px; top: calc(100% + 7px); }
          .zp-fab-menu-circle { width: 34px; height: 34px; }
        }
        @media (max-width: 390px) {
          .zp-navbar-enquire-btn { display: none !important; }
        }
        @media (max-width: 340px) {
          .zp-navbar-inner { height: 62px; }
          .zp-navbar-logo-box { width: 34px; height: 34px; }
          .zp-navbar-brand-title { font-size: 14px; }
          .zp-navbar-brand-tagline { font-size: 7.5px; letter-spacing: 0.25px; }
          .zp-mobile-menu-btn { width: 36px !important; height: 36px !important; }
          .zp-fab-menu-circle { width: 32px; height: 32px; }
        }
      `}</style>
    </header>
  );
};
