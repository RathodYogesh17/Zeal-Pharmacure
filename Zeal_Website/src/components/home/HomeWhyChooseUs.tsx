import React from 'react';
import { ShieldCheck, Pill, Users, FileCheck2, Handshake, Truck, Award, Sparkles } from 'lucide-react';
import { AutoSnapCarousel } from '../common/AutoSnapCarousel';
import './HomeStyles.css';

export const HomeWhyChooseUs: React.FC = () => {
  const cards = [
    {
      title: 'Quality-Focused Manufacturing',
      desc: 'Products manufactured at facilities following applicable pharmaceutical quality standards.',
      icon: <ShieldCheck size={24} style={{ color: '#2563EB' }} />,
      bg: '#EFF6FF',
      border: '#BFDBFE',
    },
    {
      title: 'Diverse Product Portfolio',
      desc: 'A wide range of pharmaceutical formulations across multiple therapeutic segments.',
      icon: <Pill size={24} style={{ color: 'var(--zp-primary, #7C3AED)' }} />,
      bg: '#F5F3FF',
      border: '#DDD6FE',
    },
    {
      title: 'Dedicated Business Support',
      desc: 'Responsive assistance for stockist, distributor and bulk purchase enquiries.',
      icon: <Users size={24} style={{ color: '#0284C7' }} />,
      bg: '#F0F9FF',
      border: '#BAE6FD',
    },
    {
      title: 'Product Documentation',
      desc: 'Access to relevant product information, compositions and available documentation.',
      icon: <FileCheck2 size={24} style={{ color: '#059669' }} />,
      bg: '#ECFDF5',
      border: '#A7F3D0',
    },
    {
      title: 'Business Partnership Opportunities',
      desc: 'Opportunities to develop long-term business relationships with Zeal Pharmacure.',
      icon: <Handshake size={24} style={{ color: '#D97706' }} />,
      bg: '#FEF3C7',
      border: '#FDE68A',
    },
    {
      title: 'Reliable Order & Distribution Support',
      desc: 'Order coordination and distribution assistance to support business requirements.',
      icon: <Truck size={24} style={{ color: '#DB2777' }} />,
      bg: '#FDF2F8',
      border: '#FCE7F3',
    },
  ];

  return (
    <section className="zp-section-compact" style={{ padding: '76px 0', background: '#FFFFFF', borderTop: '1px solid #F1F5F9' }}>
      <div className="container">
        {/* Executive Section Header with Right-Side Trust Scorecard */}
        <div className="zp-home-testimonials-header-row">
          <div>
            <div className="zp-home-testimonials-badge">
              <Sparkles size={13} />
              <span>Why Choose Zeal Pharmacure</span>
            </div>

            <h2 className="zp-home-testimonials-title">
              Why Partner with <span className="highlight-gradient">Zeal Pharmacure?</span>
            </h2>

            <p className="zp-home-testimonials-sub">
              Discover quality pharmaceutical products, a diverse product portfolio and dedicated business support designed to build strong, long-term partnerships with stockists and distributors.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <div className="zp-home-testimonials-scorecard">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#FEF3C7',
                    border: '1px solid #FDE68A',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Award size={18} style={{ color: '#D97706' }} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'Outfit, sans-serif',
                      fontWeight: 900,
                      fontSize: '15px',
                      color: '#0F172A',
                    }}
                  >
                    33+ Years
                  </div>
                  <div style={{ fontSize: '11px', color: '#D97706', fontWeight: 700 }}>
                    Pharma Excellence
                  </div>
                </div>
              </div>
              <div style={{ height: '24px', width: '1px', background: '#E2E8F0' }} />
              <div style={{ fontSize: '11.5px', color: '#475569', fontWeight: 700, lineHeight: 1.3 }}>
                <div>850+ Partners</div>
                <div style={{ color: '#059669', fontSize: '10.5px' }}>Pan-India Network</div>
              </div>
            </div>
          </div>
        </div>

        <AutoSnapCarousel
          itemCount={cards.length}
          intervalMs={5000}
          trackClassName="zp-wide-mobile-cards"
          gridStyle={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '22px' }}
        >
          {cards.map((c, idx) => (
            <div
              key={idx}
              className="zp-card-subtle zp-wide-mobile-card"
              style={{
                background: '#FFFFFF',
                borderRadius: '20px',
                border: '1.5px solid #E2E8F0',
                padding: '24px 22px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '16px',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.03)',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div
                className="zp-wide-mobile-icon"
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '16px',
                  background: c.bg,
                  border: `1px solid ${c.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {c.icon}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <h4
                  style={{
                    fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#0F172A',
                    marginBottom: '6px',
                    lineHeight: 1.3,
                  }}
                >
                  {c.title}
                </h4>
                <p
                  style={{
                    fontFamily: 'var(--font-body, "Plus Jakarta Sans", sans-serif)',
                    fontSize: '13px',
                    color: '#64748B',
                    lineHeight: 1.55,
                    margin: 0,
                  }}
                >
                  {c.desc}
                </p>
              </div>
            </div>
          ))}
        </AutoSnapCarousel>
      </div>
    </section>
  );
};
