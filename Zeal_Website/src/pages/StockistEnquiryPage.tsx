import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Truck } from 'lucide-react';
import { FranchiseEnquiryModal } from '../components/modals/FranchiseEnquiryModal';
import { usePageSeo, SITE_ORIGIN } from '../utils/seoUtils';

const SUPPLY_REGIONS = [
  'Gujarat (Surat, Ahmedabad, Vadodara, Rajkot)',
  'Maharashtra (Mumbai, Pune, Nashik, Nagpur)',
  'Rajasthan (Jaipur, Udaipur, Jodhpur)',
  'Madhya Pradesh (Indore, Bhopal)',
  'Uttar Pradesh & Delhi NCR',
  'Karnataka & Pan-India Dispatch',
];

/** Dedicated public landing page for stockist campaign traffic. */
export const StockistEnquiryPage: React.FC = () => {
  const navigate = useNavigate();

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
              <span
                key={region}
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
                }}
              >
                <MapPin size={12} color="#7C3AED" />
                <span>{region}</span>
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

export default StockistEnquiryPage;
