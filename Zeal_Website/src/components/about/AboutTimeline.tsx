import React from 'react';
import { Layers, Store, ShieldCheck, Briefcase, Truck, TrendingUp, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { SectionHeader } from '../common';

export const AboutTimeline: React.FC = () => {
  const { openFranchiseModal } = useSiteSettings();

  const timelineMilestones = [
    {
      year: '2010',
      title: 'Foundation in Surat, Gujarat',
      desc: 'Started operations in Surat, Gujarat, with a commitment to delivering quality pharmaceutical products and building trusted relationships across the healthcare distribution network.',
      badge: 'Foundation',
      side: 'left' as const,
      tone: 'purple' as const,
      icon: <Store size={20} strokeWidth={2} />,
    },
    {
      year: '2014',
      title: 'Quality-Focused Manufacturing Partnerships',
      desc: 'Built manufacturing partnerships with quality-focused pharmaceutical facilities, supporting consistent product quality and reliable supply.',
      badge: 'Partnerships',
      side: 'right' as const,
      tone: 'green' as const,
      icon: <ShieldCheck size={20} strokeWidth={2} />,
    },
    {
      year: '2018',
      title: 'Expansion of Stockist & Distribution Network',
      desc: 'Expanded our pharmaceutical distribution network through stockist and distributor partnerships, strengthening our market presence across multiple Indian states.',
      badge: 'Distribution',
      side: 'left' as const,
      tone: 'purple' as const,
      icon: <Briefcase size={20} strokeWidth={2} />,
    },
    {
      year: '2022',
      title: 'Centralized Warehousing & Inventory Management',
      desc: 'Strengthened our supply chain with centralized warehousing, barcode-based inventory management and organized distribution operations to support efficient product movement.',
      badge: 'Supply Chain',
      side: 'right' as const,
      tone: 'green' as const,
      icon: <Truck size={20} strokeWidth={2} />,
    },
    {
      year: '2025–2026',
      title: '130+ Pharmaceutical Formulations & Expanding Network',
      desc: 'Expanded our portfolio to over 130 pharmaceutical formulations, supported by centralized logistics operations in Surat and a growing stockist and distributor network.',
      badge: 'Current Phase',
      side: 'left' as const,
      tone: 'purple' as const,
      icon: <TrendingUp size={20} strokeWidth={2} />,
    },
  ];

  return (
    <section className="zp-about-timeline-section">
      <div className="container zp-about-timeline-container">
        <SectionHeader
          badge="GROWTH STORY"
          badgeIcon={<Layers size={13} />}
          title="Milestones of Excellence (2010–2026)"
          subtitle="Explore our journey from a pharmaceutical business in Surat, Gujarat, to an expanding pharmaceutical marketing and distribution network across India."
          centered={true}
          className="zp-about-timeline-heading"
        />

        <div className="zp-about-timeline-track">
          {/* Center Spine Line */}
          <div className="zp-about-timeline-spine" aria-hidden="true" />

          <div className="zp-about-timeline-list">
            {timelineMilestones.map((item, idx) => (
              <div
                key={idx}
                className={`zp-about-timeline-row ${item.side === 'left' ? 'is-left' : 'is-right'}`}
              >
                {/* Center Node Badge */}
                <div
                  className={`zp-about-timeline-node ${item.tone === 'green' ? 'is-green' : 'is-purple'}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </div>

                {/* Milestone Card */}
                <article
                  className={`zp-card-subtle zp-about-timeline-card ${item.tone === 'green' ? 'is-green' : 'is-purple'}`}
                >
                  <div className="zp-about-timeline-card-top">
                    <span className={`zp-about-timeline-year ${item.tone === 'green' ? 'is-green' : 'is-purple'}`}>
                      {item.year}
                    </span>
                    <span className={`zp-about-timeline-badge ${item.tone === 'green' ? 'is-green' : 'is-purple'}`}>
                      {item.badge}
                    </span>
                  </div>

                  <h4 className="zp-about-timeline-card-title">{item.title}</h4>
                  <p className="zp-about-timeline-card-desc">{item.desc}</p>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Final Conversion CTA Below Timeline */}
        <div className="zp-about-timeline-cta">
          <div className="zp-about-timeline-cta-copy">
            <h3>Grow With Zeal Pharmacure</h3>
            <p>
              Partner with us and become a part of our growing pharmaceutical distribution network.
            </p>
          </div>
          <button
            type="button"
            onClick={openFranchiseModal}
            className="zp-about-timeline-cta-btn"
          >
            <span>Become a Stockist / Distributor</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};
