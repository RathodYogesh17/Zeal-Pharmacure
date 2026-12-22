import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X, User as UserIcon, LogOut, ChevronDown, ShieldCheck, ExternalLink, ChevronRight, Building2, MessageSquare, Phone } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useAuth } from '../../context/AuthContext';
import { UserAvatar } from '../common';

export const Navbar: React.FC = () => {
  const { settings, openFranchiseModal, productCount } = useSiteSettings();
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [enquiryChooserOpen, setEnquiryChooserOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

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
      <div className="container zp-navbar-inner" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '10px',
      }}>
        {/* Brand Logo */}
        <Link to="/" className="zp-navbar-brand" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', minWidth: 0 }}>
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

      {/* Mobile Menu Half-Screen Shutter Dropdown */}
      <div
        className={`zp-mobile-drawer-backdrop ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      <div
        className={`zp-mobile-drawer-shell ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="zp-mobile-drawer-clip">
          <div className="zp-mobile-drawer">
            {/* Quick Contact Strip */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '8px',
            }}>
              <a
                href={`tel:${(settings.phone || '+919909160190').replace(/[^\d+]/g, '')}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  padding: '7px 8px',
                  borderRadius: '9px',
                  background: '#F5F3FF',
                  border: '1px solid #DDD6FE',
                  color: '#6D28D9',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <Phone size={12} />
                <span>Call Helpline</span>
              </a>
              <a
                href={`mailto:${settings.email || 'zealpharmacure@gmail.com'}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  padding: '7px 8px',
                  borderRadius: '9px',
                  background: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  color: '#047857',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <span>Email Us</span>
              </a>
            </div>

            {/* User status in mobile */}
            {isAuthenticated && user ? (
              <div style={{
                background: '#FAF5FF',
                padding: '8px 10px',
                borderRadius: '10px',
                border: '1px solid #DDD6FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', minWidth: 0 }}
                >
                  <UserAvatar
                    image={user.profileImage}
                    name={user.name}
                    size={34}
                    fontSize={14}
                    showBadge={true}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#4C1D95', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                    <div style={{ fontSize: '11px', color: '#6B21A8' }}>View Profile</div>
                  </div>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#DC2626',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    padding: '4px 8px',
                    flexShrink: 0,
                  }}
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  padding: '8px 10px',
                  borderRadius: '9px',
                  border: '1.5px solid #7C3AED',
                  color: '#7C3AED',
                  fontSize: '13px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                <UserIcon size={14} />
                <span>Sign In / Register</span>
              </Link>
            )}

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {navLinks.map((link, idx) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    fontSize: '14px',
                    fontWeight: isActive(link.path) ? 700 : 500,
                    color: isActive(link.path) ? '#7C3AED' : '#1E293B',
                    padding: '8px 2px',
                    borderBottom: idx === navLinks.length - 1 ? 'none' : '1px solid #F1F5F9',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{link.name}</span>
                  <ChevronRight size={14} color={isActive(link.path) ? '#7C3AED' : '#CBD5E1'} />
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setEnquiryChooserOpen(true);
              }}
              className="btn btn-primary"
              style={{
                marginTop: '2px',
                width: '100%',
                borderRadius: '9px',
                padding: '9px 14px',
                fontSize: '13.5px',
              }}
            >
              <span>Enquire Now</span>
              <ArrowRight size={15} />
            </button>
          </div>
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

        .zp-mobile-drawer-backdrop {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          height: 100vh;
          background: rgba(15, 23, 42, 0.34);
          backdrop-filter: blur(2px);
          z-index: 998;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity 0.3s ease, visibility 0.3s ease;
        }
        .zp-mobile-drawer-backdrop.is-open {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }

        .zp-mobile-drawer-shell {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          z-index: 1001;
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: grid-template-rows 0.34s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease, visibility 0.34s ease;
        }
        .zp-mobile-drawer-shell.is-open {
          grid-template-rows: 1fr;
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
        }
        .zp-mobile-drawer-clip {
          overflow: hidden;
          min-height: 0;
        }
        .zp-mobile-drawer {
          background: #FFFFFF;
          border-top: 1px solid #E2E8F0;
          border-bottom-left-radius: 20px;
          border-bottom-right-radius: 20px;
          box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16);
          max-height: 50dvh;
          overflow-y: auto;
          overscroll-behavior: contain;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 12px 18px 16px;
          transform: translateY(-10px);
          transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .zp-mobile-drawer-shell.is-open .zp-mobile-drawer {
          transform: translateY(0);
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
          .zp-mobile-drawer { padding: 10px 14px 14px; gap: 6px; max-height: 50dvh; }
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
          .zp-mobile-drawer { padding: 10px 12px 14px; gap: 6px; max-height: 50dvh; }
        }
      `}</style>
    </header>
  );
};
