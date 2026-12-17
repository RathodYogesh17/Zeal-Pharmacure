import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FranchiseEnquiryModal } from '../components/modals/FranchiseEnquiryModal';

/** Dedicated public landing page for stockist campaign traffic. */
export const StockistEnquiryPage: React.FC = () => {
  const navigate = useNavigate();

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
