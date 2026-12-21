import React from 'react';
import {
  Building2,
  PhoneCall,
  MapPin,
  ExternalLink,
  Navigation,
  Clock,
  Truck,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import type { ISiteSettings } from '../../types';
import {
  VERIFIED_CORPORATE_ADDRESS,
  VERIFIED_GOOGLE_MAPS_URL,
  VERIFIED_GOOGLE_MAPS_EMBED_URL,
} from '../../utils/pharmaUtils';

export interface ContactBranchesMapProps {
  settings: ISiteSettings;
}

const normalizeAddrForCompare = (val?: string) =>
  (val || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export const ContactBranchesMap: React.FC<ContactBranchesMapProps> = ({ settings }) => {
  const corporatePhone = settings.phone || '+91 9909160190';
  const telPhone = corporatePhone.replace(/[^+\d]/g, '');
  const corporateEmail = settings.email || 'zealpharmacure@gmail.com';
  const googleMapsUrl = VERIFIED_GOOGLE_MAPS_URL;
  const officeAddress = settings.headOfficeAddress?.trim() || VERIFIED_CORPORATE_ADDRESS;
  const depotAddress = settings.plantAddress?.trim() || officeAddress;
  const hasSeparateDepot =
    Boolean(settings.plantAddress?.trim()) &&
    normalizeAddrForCompare(depotAddress) !== normalizeAddrForCompare(officeAddress);

  return (
    <div id="central-depot-location" className="zp-flex-col zp-contact-map-stack" style={{ gap: '24px', minWidth: 0, width: '100%' }}>
      {/* Interactive Google Map Frame with Verified Surat Coordinates */}
      <div className="zp-card-box zp-contact-map-card" style={{ padding: 0, overflow: 'hidden', borderRadius: '22px', border: '1.5px solid #E2E8F0', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)', width: '100%' }}>
        {/* Map Header */}
        <div
          className="zp-contact-map-hdr"
          style={{
            padding: '14px 20px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px 12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 180px' }}>
            <div
              className="zp-contact-map-hdr-icon"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: '#EDE9FE',
                color: 'var(--zp-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <MapPin size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="zp-contact-map-hdr-title" style={{ fontSize: '13.5px', fontWeight: 800, color: '#0F172A', fontFamily: 'var(--font-heading, "Outfit", sans-serif)' }}>
                Registered Corporate Office &amp; Depot (Surat)
              </div>
              <div className="zp-hide-mobile-app" style={{ fontSize: '12px', color: '#64748B' }}>
                7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam
              </div>
            </div>
          </div>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="zp-contact-map-open-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '999px',
              background: 'var(--zp-primary)',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
              transition: 'opacity 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            <Navigation size={13} />
            <span>Open in Google Maps</span>
            <ExternalLink size={12} />
          </a>
        </div>

        {/* Embedded Google Maps Frame */}
        <div className="zp-contact-map-frame" style={{ height: 'clamp(200px, 54vw, 300px)', width: '100%', position: 'relative', background: '#F1F5F9', overflow: 'hidden' }}>
          <iframe
            title="Zeal Pharmacure - 7015-A BTM, Punagam, Surat"
            src={VERIFIED_GOOGLE_MAPS_EMBED_URL}
            width="100%"
            height="100%"
            style={{ border: 0, position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Official Corporate Office & Depot Card */}
      <div
        className="zp-card-box zp-contact-office-card"
        style={{
          padding: 'clamp(14px, 3.5vw, 28px)',
          borderRadius: '22px',
          border: '1.5px solid #E2E8F0',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
          background: '#FFFFFF',
        }}
      >
        <div className="zp-contact-office-top" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <div>
            <span
              className="zp-contact-office-badge"
              style={{
                display: 'inline-block',
                background: '#ECFDF5',
                color: '#059669',
                border: '1px solid #A7F3D0',
                fontSize: '11px',
                fontWeight: 800,
                padding: '3px 10px',
                borderRadius: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: '8px',
                fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
              }}
            >
              Registered Office &amp; Central Distribution Depot
            </span>
            <h4
              style={{
                fontSize: 'clamp(16px, 3.2vw, 20px)',
                fontWeight: 800,
                color: '#0F172A',
                fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                lineHeight: 1.25,
              }}
            >
              Zeal Pharmacure
            </h4>
          </div>

          <div
            className="zp-hide-mobile-app"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: '#F5F3FF',
              color: 'var(--zp-primary)',
              fontSize: '12px',
              fontWeight: 700,
              fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            }}
          >
            <ShieldCheck size={15} />
            <span>Surat Marketing &amp; Distribution</span>
          </div>
        </div>

        {/* Address and Info Grid */}
        <div className="zp-contact-office-info" style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#F1F5F9', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
              <Building2 size={15} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {hasSeparateDepot ? 'Registered Corporate Office Address' : 'Registered Corporate Office & Depot Address'}
              </div>
              <div style={{ fontSize: 'clamp(12px, 3vw, 13.5px)', color: '#1E293B', fontWeight: 600, lineHeight: 1.45, marginTop: '2px' }}>
                {officeAddress}
              </div>
              <div style={{ fontSize: '11px', color: '#059669', fontWeight: 600, marginTop: '2px' }}>
                Landmark: Beside RajMahal Mall, Near Sitanagar Chowk
              </div>
            </div>
          </div>

          {hasSeparateDepot && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                <Truck size={16} />
              </div>
              <div>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Central Distribution Depot Address
                </div>
                <div style={{ fontSize: '13.5px', color: '#1E293B', fontWeight: 600, lineHeight: 1.5, marginTop: '2px' }}>
                  {depotAddress}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '12px', paddingTop: '8px', borderTop: '1px solid #F1F5F9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <PhoneCall size={14} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Business Helpline</div>
                <a href={`tel:${telPhone}`} style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', textDecoration: 'none' }}>
                  {corporatePhone}
                </a>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#EFF6FF', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Mail size={14} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Official Email</div>
                <a href={`mailto:${corporateEmail}`} style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', textDecoration: 'none' }}>
                  {corporateEmail}
                </a>
              </div>
            </div>

            {settings.workingHours ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#FEF3C7', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Clock size={14} />
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Working Hours</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                    {settings.workingHours}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="zp-hide-mobile-app" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#F5F3FF', color: 'var(--zp-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Truck size={14} />
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Logistics &amp; Reach</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>
                  Pan-India Distribution Network
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '7px',
            width: '100%',
            padding: 'clamp(10px, 2.5vw, 12px) clamp(12px, 3vw, 18px)',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: 'clamp(11.5px, 3vw, 13px)',
            whiteSpace: 'nowrap',
            boxSizing: 'border-box',
            textDecoration: 'none',
            fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)',
          }}
        >
          <Navigation size={15} />
          <span>Get Driving Directions to Surat Hub</span>
          <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
};
