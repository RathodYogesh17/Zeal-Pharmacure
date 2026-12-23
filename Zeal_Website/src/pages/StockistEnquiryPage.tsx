import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FranchiseEnquiryModal } from '../components/modals/FranchiseEnquiryModal';
import { usePageSeo } from '../utils/seoUtils';

/** Dedicated public landing page for stockist campaign traffic. */
export const StockistEnquiryPage: React.FC = () => {
  const navigate = useNavigate();

  usePageSeo({
    title: 'Become an Authorized Stockist & Distributor | Zeal Pharmacure',
    description:
      'Apply for authorized wholesale stockist and pharmaceutical distribution partnerships with Zeal Pharmacure in Surat, Gujarat.',
    canonicalPath: '/stockist-enquiry',
  });

  return (
    <main style={{ minHeight: '100vh', background: '#F8FAFC' }}>
      <FranchiseEnquiryModal
        forceOpen
        standalone
        enquirySource="FRANCHISE_PAGE"
        onRequestClose={() => navigate('/')}
      />
    </main>
  );
};

export default StockistEnquiryPage;
