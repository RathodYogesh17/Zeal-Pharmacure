import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Pill, Send, Info, PhoneCall } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export const MobileAppBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { openFranchiseModal } = useSiteSettings();

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  return (
    <>
      <nav aria-label="Mobile App Navigation" className="zp-mobile-app-bottom-nav">
        <Link to="/" className={`zp-app-tab ${isActive('/') ? 'is-active' : ''}`}>
          <Home size={18} strokeWidth={isActive('/') ? 2.4 : 1.9} />
          <span>Home</span>
        </Link>

        <Link to="/products" className={`zp-app-tab ${isActive('/products') ? 'is-active' : ''}`}>
          <Pill size={18} strokeWidth={isActive('/products') ? 2.4 : 1.9} />
          <span>Products</span>
        </Link>

        <button
          type="button"
          onClick={openFranchiseModal}
          className="zp-app-tab zp-app-tab-cta"
          aria-label="Stockist & Wholesale Enquiry"
        >
          <span className="zp-app-tab-cta-pill">
            <Send size={15} strokeWidth={2.2} />
          </span>
          <span>Enquire</span>
        </button>

        <Link to="/about" className={`zp-app-tab ${isActive('/about') ? 'is-active' : ''}`}>
          <Info size={18} strokeWidth={isActive('/about') ? 2.4 : 1.9} />
          <span>About</span>
        </Link>

        <Link to="/contact" className={`zp-app-tab ${isActive('/contact') ? 'is-active' : ''}`}>
          <PhoneCall size={18} strokeWidth={isActive('/contact') ? 2.4 : 1.9} />
          <span>Contact</span>
        </Link>
      </nav>

      <style>{`
        .zp-mobile-app-bottom-nav {
          display: none;
        }
        @media (max-width: 450px) {
          .zp-mobile-app-bottom-nav {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 998;
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            align-items: end;
            background: rgba(255, 255, 255, 0.96);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border-top: 1px solid #E2E8F0;
            box-shadow: 0 -6px 20px rgba(15, 23, 42, 0.08);
            padding: 6px 4px calc(6px + env(safe-area-inset-bottom, 0px));
          }
          .zp-app-tab {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            color: #64748B;
            font-size: 10px;
            font-weight: 700;
            text-decoration: none;
            background: none;
            border: none;
            padding: 4px 2px;
            min-width: 0;
            cursor: pointer;
            transition: color 0.15s ease;
          }
          .zp-app-tab.is-active {
            color: #7C3AED;
          }
          .zp-app-tab-cta {
            color: #7C3AED;
            font-weight: 800;
            margin-top: -12px;
          }
          .zp-app-tab-cta-pill {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%);
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(124, 58, 237, 0.4);
            border: 2px solid #FFFFFF;
          }
        }
      `}</style>
    </>
  );
};
