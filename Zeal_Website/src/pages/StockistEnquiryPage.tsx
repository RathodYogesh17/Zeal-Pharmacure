import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Truck, PhoneCall, ShieldCheck } from 'lucide-react';
import { FranchiseEnquiryModal } from '../components/modals/FranchiseEnquiryModal';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { buildWhatsAppBusinessUrl } from '../utils/pharmaUtils';
import { usePageSeo, SITE_ORIGIN } from '../utils/seoUtils';

const SUPPLY_REGIONS = [
  { label: 'Gujarat (Surat, Ahmedabad, Vadodara, Rajkot)', to: '/stockist/gujarat' },
  { label: 'Maharashtra (Mumbai, Pune, Nashik, Nagpur)', to: '/stockist/maharashtra' },
  { label: 'Rajasthan (Jaipur, Udaipur, Jodhpur)', to: '/stockist/rajasthan' },
  { label: 'Madhya Pradesh (Indore, Bhopal)', to: '/stockist/madhya-pradesh' },
  { label: 'Uttar Pradesh & Delhi NCR', to: '/stockist/india' },
  { label: 'Karnataka & Pan-India Dispatch', to: '/stockist/india' },
];

/** Dedicated public landing page for stockist campaign traffic. */
export const StockistEnquiryPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useSiteSettings();
  const phoneDisplay = settings.salesHelpline || settings.phone || '+91 9909160190';
  const telHref = `tel:${phoneDisplay.replace(/[^\d+]/g, '') || '+919909160190'}`;
  const waHref = buildWhatsAppBusinessUrl(
    settings.whatsappNumber || phoneDisplay,
    'Hello Zeal Pharmacure team! I want to apply for Authorized Stockist / Wholesale Distributorship.'
  );

  usePageSeo({
    title: 'Authorized Pharmaceutical Stockist & Wholesale Distributor Enquiry | Zeal Pharmacure, Surat',
    description:
      'Apply for authorized wholesale stockist and pharmaceutical distribution partnerships with Zeal Pharmacure, Surat across Gujarat, Maharashtra, Rajasthan, MP, UP, and Pan-India.',
    keywords:
      'Authorized Stockist Zeal Pharmacure, Pharmaceutical Wholesale Distributor Gujarat, Pharma Stockist Surat, Wholesale Medicine Supplier India',
    canonicalPath: '/stockist-enquiry',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Authorized Pharmaceutical Stockist & Wholesale Supply',
      provider: {
        '@type': 'Organization',
        name: 'Zeal Pharmacure',
        url: SITE_ORIGIN,
      },
      areaServed: ['Gujarat', 'Maharashtra', 'Rajasthan', 'Madhya Pradesh', 'Uttar Pradesh', 'Karnataka', 'India'],
      serviceType: 'Pharmaceutical Wholesale Distribution & Stockist Partnership',
    },
  });

  return (
    <main style={{ minHeight: '100vh', background: '#F8FAFC', paddingBottom: '48px' }}>
      <section
        aria-label="Direct Stockist Desk Connect"
        style={{
          maxWidth: '920px',
          margin: '14px auto 12px',
          padding: '0 14px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #13092D 0%, #2E1065 100%)',
            borderRadius: '16px',
            padding: '12px 14px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
            boxShadow: '0 8px 22px rgba(46, 16, 101, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <ShieldCheck size={16} color="#34D399" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#F8FAFC' }}>
              Surat HQ Stockist Desk &bull; WHO-GMP &amp; ISO 9001:2015
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <a
              href={telHref}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.12)',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <PhoneCall size={13} color="#34D399" />
              <span>Call Desk</span>
            </a>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '6px 12px',
                borderRadius: '10px',
                background: '#25D366',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              <WhatsAppIcon size={13} color="#FFFFFF" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      <FranchiseEnquiryModal
        forceOpen
        standalone
        enquirySource="FRANCHISE_PAGE"
        onRequestClose={() => navigate('/')}
      />

      <section
        aria-label="Pan-India Wholesale Supply Coverage"
        style={{
          maxWidth: '920px',
          margin: '16px auto 0',
          padding: '0 16px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: '18px',
            border: '1.5px solid #DDD6FE',
            padding: 'clamp(16px, 3vw, 24px)',
            boxShadow: '0 4px 16px rgba(124, 58, 237, 0.05)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#6D28D9', fontWeight: 800, fontSize: '14px' }}>
            <Truck size={17} />
            <span>Pan-India Authorized Stockist &amp; Wholesale Supply Network</span>
          </div>
          <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#475569', lineHeight: 1.55 }}>
            From our central pharmaceutical dispatch hub in Punagam, Surat (Gujarat), Zeal Pharmacure supplies 130+ formulations to licensed wholesale stockists, distributors, chemists, and institutional buyers across:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {SUPPLY_REGIONS.map((region) => (
              <Link
                key={region.label}
                to={region.to}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: '#FAF5FF',
                  border: '1px solid #E9D5FF',
                  color: '#4C1D95',
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '5px 11px',
                  borderRadius: '999px',
                  textDecoration: 'none',
                }}
              >
                <MapPin size={12} color="#7C3AED" />
                <span>{region.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default StockistEnquiryPage;
