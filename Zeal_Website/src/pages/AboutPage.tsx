import React from 'react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { usePageSeo } from '../utils/seoUtils';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import {
  AboutHero,
  AboutCorporateProfile,
  AboutMissionVision,
  AboutPillars,
  AboutTimeline,
  AboutLeadership,
  AboutCertifications,
} from '../components/about';

export const AboutPage: React.FC = () => {
  const { about } = useSiteSettings();

  usePageSeo({
    title: 'About Us | Zeal Pharmacure - Legacy & Quality Excellence',
    description:
      'Learn about Zeal Pharmacure in Surat, Gujarat — a pharmaceutical marketing and wholesale distribution company partnering with WHO-GMP certified manufacturers and ISO 9001:2015 quality management.',
    canonicalPath: '/about',
  });

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', color: '#0F172A' }}>
      {/* 1. Hero Header */}
      <AboutHero />

      {/* 2. Corporate Profile: "Who We Are" */}
      <AboutCorporateProfile />

      {/* 4. Mission & Vision */}
      <AboutMissionVision mission={about?.mission} vision={about?.vision} />

      {/* 5. The 4 Pillars of Zeal Distribution Excellence */}
      <AboutPillars />

      {/* 6. Growth Milestones Interactive Snake Timeline (2010 – 2026) */}
      <AboutTimeline />

      {/* 7. Leadership & Managing Director's Perspective */}
      <AboutLeadership
        directorMessage={about?.directorMessage}
        directorName={about?.directorName}
        directorTitle={about?.directorTitle}
      />

      {/* 8. Certifications & Regulatory Accreditations */}
      <AboutCertifications />

      {/* 9. Pre-Footer Monopoly Franchise Call to Action */}
      <PreFooterBanner />
    </div>
  );
};
