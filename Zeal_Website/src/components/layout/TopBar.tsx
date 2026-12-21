import React from 'react';
import { Phone, Mail, ShieldCheck } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export const TopBar: React.FC = () => {
  const { settings } = useSiteSettings();

  return (
    <div
      className="zp-site-topbar"
      style={{
        background: '#4C1D95',
        color: '#EDE9FE',
        fontSize: '12.5px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '7px 0',
        position: 'relative',
        zIndex: 999,
      }}
    >
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '6px 12px',
      }}>
        {/* Left: Contact Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', minWidth: 0 }}>
          <a
            href={`tel:${settings.phone}`}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#EDE9FE', whiteSpace: 'nowrap' }}
          >
            <Phone size={12} style={{ color: '#A78BFA', flexShrink: 0 }} />
            <span>Hotline: <strong>{settings.phone}</strong></span>
          </a>

          <a
            href={`mailto:${settings.email}`}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#EDE9FE' }}
            className="hide-mobile"
          >
            <Mail size={13} style={{ color: '#A78BFA' }} />
            <span>{settings.email}</span>
          </a>
        </div>

        {/* Right: Accreditations */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#34D399', fontWeight: 600, whiteSpace: 'nowrap' }}>
            <ShieldCheck size={13} style={{ flexShrink: 0 }} />
            <span>ISO 9001:2015 • Partner GMP</span>
          </span>
        </div>
      </div>
      <style>{`
        @media (max-width: 450px) {
          .zp-site-topbar { display: none !important; }
        }
      `}</style>
    </div>
  );
};
