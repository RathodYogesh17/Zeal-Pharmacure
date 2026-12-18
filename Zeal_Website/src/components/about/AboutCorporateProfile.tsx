import React from 'react';
import { Link } from 'react-router-dom';
import { Building, Check, ArrowRight, Package } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getMediaUrl } from '../../utils/mediaUtils';

export const AboutCorporateProfile: React.FC = () => {
  const { productCount, about, settings } = useSiteSettings();
  const depotImage = getMediaUrl((about as any)?.depotImage || (settings as any)?.promoBanners?.warehouseDepot, '/banners/stockist_warehouse_rack.jpg');
  const promoKitImage = getMediaUrl((about as any)?.marketingKitImage, '/promos/promo_zealcovit.jpg');
  const highlights = [
    'Pharmaceutical marketing and distribution',
    `${productCount}+ formulations across therapeutic segments`,
    'Stockist and distributor partnerships',
    'Product and business support',
  ];

  return (
    <section className="zp-about-profile-section">
      <div className="container">
        <div className="zp-about-profile-grid">
          {/* Left Text */}
          <div className="zp-about-profile-copy">
            <div style={{ marginBottom: '14px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: 'var(--zp-primary, #7C3AED)', background: 'var(--zp-primary-light, #F5F3FF)', padding: '4px 12px', borderRadius: '999px', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-heading, "Outfit", sans-serif)', }}>
                <Building size={13} />
                <span>Our Corporate Profile</span>
              </span>
            </div>

            <h2 className="zp-about-profile-title">
              Connecting Quality Healthcare with Trusted Distribution Partners
            </h2>

            <p className="zp-about-profile-description">
              <strong>Zeal Pharmacure</strong> is a pharmaceutical marketing and wholesale distribution company offering {productCount}+ formulations across multiple therapeutic segments. We are committed to supporting stockists and distribution partners through product availability information, quality-focused operations and dedicated business support.
            </p>

            <p className="zp-about-profile-secondary">
              Explore our product range or contact our team for current availability and partnership enquiries.
            </p>

            {/* Highlights */}
            <div className="zp-about-profile-highlights">
              {highlights.map((point, i) => (
                <div key={i} className="zp-about-profile-highlight">
                  <div className="zp-about-profile-check">
                    <Check size={13} strokeWidth={3} />
                  </div>
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="zp-about-profile-actions">
              <Link
                to="/products"
                className="zp-about-profile-primary-link">
                <span>Explore Therapeutic Divisions</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/contact"
                className="zp-about-profile-secondary-link">
                <span>Contact Our Team</span>
              </Link>
            </div>
          </div>

          {/* Right Dual Visual Showcase */}
          <div className="zp-about-profile-media-list">
            <article className="zp-about-profile-media-card">
              <img
                src={depotImage}
                alt="Pharmaceutical warehouse shelving"
                loading="lazy"
                decoding="async"
              />
              <div className="zp-about-profile-media-caption">
                <div>
                  <h3>
                    Pharmaceutical Distribution
                  </h3>
                  <p>Product supply and distribution support for business partners.</p>
                </div>
                <span className="zp-about-profile-tag">
                  Partner Support
                </span>
              </div>
            </article>

            <article className="zp-about-profile-media-card">
              <img
                src={promoKitImage}
                alt="Zealcovit product packaging from the Zeal Pharmacure portfolio"
                loading="lazy"
                decoding="async"
              />
              <div className="zp-about-profile-media-caption">
                <div>
                  <h3>Zeal Pharmacure Product Portfolio</h3>
                  <p>Product information for stockist and distribution partners.</p>
                </div>
                <Package size={20} aria-hidden="true" />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
