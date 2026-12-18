import React from 'react';
import { CheckCircle2, ShieldCheck, Award, Package, Truck } from 'lucide-react';
import { SectionHeader } from '../common';

export const AboutPillars: React.FC = () => {
  const distributionPillars = [
    {
      title: 'Quality-Assured Formulations',
      desc: 'We focus on quality-driven pharmaceutical formulations sourced from manufacturing partners operating under applicable pharmaceutical quality standards.',
      icon: <ShieldCheck size={26} style={{ color: 'var(--zp-primary, #7C3AED)' }} />,
      bg: '#F5F3FF',
      border: '#DDD6FE',
    },
    {
      title: 'Protected Stockist Territories',
      desc: 'We support authorized stockist partners through defined distribution territories, transparent business agreements and structured wholesale pricing policies.',
      icon: <Award size={26} style={{ color: '#059669' }} />,
      bg: '#ECFDF5',
      border: '#A7F3D0',
    },
    {
      title: 'Comprehensive Marketing Support',
      desc: 'We provide promotional resources, product literature, visual aids and marketing materials to help our authorized distribution partners grow their business.',
      icon: <Package size={26} style={{ color: '#D97706' }} />,
      bg: '#FFFBEB',
      border: '#FDE68A',
    },
    {
      title: 'Reliable Pan-India Distribution',
      desc: 'Our distribution network and logistics partnerships support efficient order processing, dependable dispatch and product availability across our serviceable markets in India.',
      icon: <Truck size={26} style={{ color: '#DC2626' }} />,
      bg: '#FEF2F2',
      border: '#FECACA',
    },
  ];

  return (
    <section className="zp-about-pillars-section">
      <div className="container">
        <SectionHeader
          badge="Ethical Distribution Standards"
          badgeIcon={<CheckCircle2 size={13} />}
          title="The Four Pillars of Zeal Excellence"
          subtitle="Our approach to quality, partner support and reliable pharmaceutical distribution."
          centered={true}
          className="zp-about-pillars-heading"
        />

        <div className="zp-about-pillars-grid">
          {distributionPillars.map((v, idx) => (
            <div
              key={idx}
              className="zp-card-subtle zp-about-pillar-card"
              style={{ borderColor: v.border }}>
              <div className="zp-about-pillar-icon" style={{ background: v.bg }}>
                {v.icon}
              </div>
              <h3>
                {v.title}
              </h3>
              <p>
                {v.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
