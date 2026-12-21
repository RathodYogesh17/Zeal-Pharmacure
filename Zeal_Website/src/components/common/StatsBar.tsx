import React from 'react';
import { Pill, Award, Users, FlaskConical, Truck } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';

export interface IStatItem {
  icon: React.ReactNode;
  value?: string | number;
  number?: string | number;
  plusColor?: string;
  label: string;
  sub: string;
  bg?: string;
  border?: string;
}

export interface StatsBarProps {
  variant?: 'cards' | 'inline';
  items?: IStatItem[];
  style?: React.CSSProperties;
  className?: string;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  variant = 'cards',
  items,
  style,
  className = '',
}) => {
  const { productCount } = useSiteSettings();

  if (variant === 'inline') {
    const defaultAboutStats: IStatItem[] = [
      { label: 'Formulations', value: `${productCount}+`, sub: 'Product portfolio', icon: <FlaskConical size={22} style={{ color: 'var(--zp-primary, #7C3AED)' }} /> },
      { label: 'Therapeutic Segments', value: 'Multiple', sub: 'Explore our product range', icon: <Pill size={22} style={{ color: 'var(--zp-primary, #7C3AED)' }} /> },
      { label: 'Stockist Partnerships', value: 'B2B', sub: 'Business opportunities', icon: <Users size={22} style={{ color: 'var(--zp-primary, #7C3AED)' }} /> },
      { label: 'Distribution', value: 'Support', sub: 'For business partners', icon: <Truck size={22} style={{ color: 'var(--zp-primary, #7C3AED)' }} /> },
    ];
    const displayItems = items || defaultAboutStats;

    return (
      <div className={`container zp-stats-section ${className}`} style={{ marginTop: '-40px', position: 'relative', zIndex: 10, ...style }}>
        <div className="zp-stats-grid" style={{ background: '#FFFFFF', borderRadius: '20px', padding: 'clamp(16px, 3vw, 24px) clamp(14px, 3.5vw, 32px)', boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)', border: '1.5px solid #E2E8F0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '20px' }}>
          {displayItems.map((item, idx) => (
            <div
              key={idx}
              className="zp-stat-card"
              style={{ display: 'flex', alignItems: 'center', gap: '16px', borderRight: idx !== displayItems.length - 1 ? '1px solid #F1F5F9' : 'none', paddingRight: '10px' }}
            >
              <div
                className="zp-stat-icon"
                style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#F5F3FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
              >
                {item.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="zp-stat-num" style={{ fontSize: '26px', fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>
                  {item.value || item.number}
                </div>
                <div className="zp-stat-label" style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginTop: '3px' }}>
                  {item.label}
                </div>
                <div className="zp-stat-sub" style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                  {item.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // variant === 'cards' (Home standard)
  const defaultHomeStats: IStatItem[] = [
    {
      icon: <Pill size={24} style={{ color: 'var(--zp-primary, #7C3AED)' }} />,
      bg: '#F5F3FF',
      border: '#DDD6FE',
      number: `${productCount}`,
      plusColor: 'var(--zp-primary, #7C3AED)',
      label: 'Formulation Products',
      sub: 'Live Pharmaceutical Portfolio',
    },
    {
      icon: <Award size={24} style={{ color: '#059669' }} />,
      bg: '#ECFDF5',
      border: '#A7F3D0',
      number: '33',
      plusColor: '#059669',
      label: 'Years Experience',
      sub: 'Healthcare & Distribution Legacy',
    },
    {
      icon: <Users size={24} style={{ color: '#2563EB' }} />,
      bg: '#EFF6FF',
      border: '#BFDBFE',
      number: '850',
      plusColor: '#2563EB',
      label: 'Happy Clients',
      sub: 'Stockists & Healthcare Partners',
    },
    {
      icon: <Truck size={24} style={{ color: '#EA580C' }} />,
      bg: '#FFF7ED',
      border: '#FED7AA',
      number: '28',
      plusColor: '#EA580C',
      label: 'States Covered',
      sub: 'Pan-India Distribution Network',
    },
  ];
  const displayItems = items || defaultHomeStats;

  return (
    <section className={`zp-stats-section ${className}`} style={{ position: 'relative', zIndex: 10, marginTop: '-38px', marginBottom: '16px', ...style }}>
      <div className="container">
        <div className="zp-stats-grid" style={{ background: '#FFFFFF', borderRadius: '22px', border: '1.5px solid var(--zp-primary-light, #F5F3FF)', boxShadow: '0 20px 40px -12px rgba(124, 58, 237, 0.12), 0 4px 16px rgba(15, 23, 42, 0.04)', padding: '24px 28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '20px' }}>
          {displayItems.map((s, idx) => (
            <div
              key={idx}
              className="zp-card-subtle zp-stat-card"
              style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '10px 14px', borderRadius: '14px' }}
            >
              <div className="zp-stat-icon" style={{ width: '52px', height: '52px', borderRadius: '14px', background: s.bg, border: `1px solid ${s.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {s.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="zp-stat-num" style={{ fontSize: '30px', fontWeight: 900, color: '#0F172A', lineHeight: 1.1, letterSpacing: '-0.5px' }}>
                  {s.number || s.value}
                  {/^\d/.test(String(s.number || s.value || '')) && <span style={{ color: s.plusColor || 'var(--zp-primary, #7C3AED)' }}>+</span>}
                </div>
                <div className="zp-stat-label" style={{ fontSize: '13.5px', fontWeight: 800, color: '#1E293B', marginTop: '2px' }}>
                  {s.label}
                </div>
                <div className="zp-stat-sub" style={{ fontSize: '11.5px', color: '#64748B', fontWeight: 500, marginTop: '1px' }}>
                  {s.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
