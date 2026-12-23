import React, { useMemo, useRef, useState } from 'react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageSeo } from '../utils/seoUtils';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import { FaqAccordion } from '../components/common';
import { mergeContactFaqs } from '../api/contentService';
import {
  ContactHero,
  ContactInfoCards,
  ContactFeatureBanners,
  ContactForm,
  ContactBranchesMap,
  type ContactInquiryNature,
} from '../components/contact';

export const ContactPage: React.FC = () => {
  const { settings, faqs, openFranchiseModal } = useSiteSettings();
  const formSectionRef = useRef<HTMLDivElement>(null);
  const [selectedInquirySubject, setSelectedInquirySubject] = useState<ContactInquiryNature | undefined>(undefined);

  usePageSeo({
    title: 'Contact Us | Zeal Pharmacure - Business, Stockist & Distribution Enquiries',
    description:
      'Contact Zeal Pharmacure in Surat, Gujarat for authorized stockist partnerships, bulk pharmaceutical orders, and institutional healthcare enquiries across India.',
    canonicalPath: '/contact',
  });

  const contactFaqs = useMemo(() => mergeContactFaqs(faqs), [faqs]);

  const handleScrollToForm = () => {
    if (formSectionRef.current) {
      formSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLocateHub = () => {
    const mapEl = document.getElementById('central-depot-location');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      handleScrollToForm();
    }
  };

  const handleRequestInstitutional = () => {
    setSelectedInquirySubject('Institutional / Hospital Supply');
    handleScrollToForm();
  };

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', color: '#0F172A' }}>
      {/* 1. Header Banner with Brand Gradient, Split Visuals & Badge */}
      <ContactHero
        onOpenFranchise={openFranchiseModal}
        onLocateHub={handleLocateHub}
      />

      {/* 2. Top 4 Contact Detail Cards */}
      <ContactInfoCards settings={settings} />

      {/* 3. Mid-Page Visual Feature Banners (Stockist & Institutional Supply) */}
      <ContactFeatureBanners
        onOpenFranchise={openFranchiseModal}
        onRequestInstitutional={handleRequestInstitutional}
      />

      {/* 4. Send Us a Business Enquiry Form & Corporate Office / Map */}
      <section
        ref={formSectionRef}
        id="contact-form-section"
        className="container zp-contact-form-section"
        style={{ padding: 'clamp(18px, 4vw, 48px) clamp(10px, 3vw, 20px) clamp(24px, 5vw, 64px)' }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: 'clamp(16px, 3.5vw, 36px)',
            alignItems: 'start',
          }}
        >
          <ContactForm selectedSubject={selectedInquirySubject} />
          <ContactBranchesMap settings={settings} />
        </div>
      </section>

      {/* 5. Stockist Distribution & Bulk Order FAQs */}
      <FaqAccordion
        faqs={contactFaqs}
        badge="Stockist & Business Queries"
        title="Frequently Asked Questions"
        subtitle="Have questions about stockist partnerships, documentation, dispatch or bulk product orders? Find quick answers below."
        style={{ borderTop: '1px solid #F1F5F9' }}
      />

      {/* 6. Pre-Footer Action Banner */}
      <PreFooterBanner
        description="Partner with Zeal Pharmacure for pharmaceutical stockist distribution, bulk product sourcing and institutional supply opportunities. Connect with our team to explore business opportunities and reliable pharmaceutical supply solutions."
      />
    </div>
  );
};
