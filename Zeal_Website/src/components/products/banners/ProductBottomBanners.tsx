import React, { useMemo } from 'react';
import { ArrowRight, Building2 } from 'lucide-react';
import { useSiteSettings } from '../../../context/SiteSettingsContext';
import { resolveProductBanners } from '../../../utils/productBannerMatcher';
import type { IProduct } from '../../../types';
import { PromoBannerCard } from './PromoBannerCard';
import { AutoSnapCarousel } from '../../common/AutoSnapCarousel';
import './ProductBanners.css';

export interface ProductBottomBannersProps {
  products?: IProduct[];
  onEnquireProduct?: (p: IProduct) => void;
  onOpenFranchise: () => void;
}

export const ProductBottomBanners: React.FC<ProductBottomBannersProps> = ({
  products = [],
  onEnquireProduct,
  onOpenFranchise,
}) => {
  const { settings } = useSiteSettings();
  const banners = useMemo(() => resolveProductBanners(products, settings), [products, settings]);

  const bottomList = [
    banners.pediatricDivision,
    banners.dermaCare,
  ];

  const handleBannerAction = (product: IProduct | null) => {
    if (product && onEnquireProduct) {
      onEnquireProduct(product);
    } else {
      onOpenFranchise();
    }
  };

  return (
    <section className="zp-container zp-section-compact zp-products-promo-section" style={{ marginTop: '28px' }}>
      <AutoSnapCarousel
        itemCount={bottomList.length}
        intervalMs={5000}
        trackClassName="zp-bottom-banners-grid"
      >
        {bottomList.map((banner, idx) => (
          <PromoBannerCard
            key={banner.product?._id || banner.title || idx}
            banner={banner}
            variant="bottom"
            onAction={handleBannerAction}
          />
        ))}
      </AutoSnapCarousel>

      {/* Wholesale Stockist Partnership Strip */}
      <div className="zp-wholesale-strip" style={{ marginTop: '36px' }}>
        <div>
          <span className="zp-wholesale-strip-label">
            <Building2 size={12} />
            <span>WHOLESALE PARTNERSHIP</span>
          </span>
          <h3 className="zp-wholesale-strip-heading">
            Interested in Stocking Zeal Pharmacure Products?
          </h3>
          <p className="zp-wholesale-strip-desc">
            Explore our pharmaceutical portfolio and connect with us for stockist and distributor opportunities across India.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFranchise}
          className="zp-btn-primary"
          style={{
            padding: '13px 24px',
            borderRadius: '999px',
            fontSize: '13.5px',
            fontWeight: 800,
            whiteSpace: 'nowrap',
            boxShadow: '0 6px 18px rgba(124, 58, 237, 0.25)',
          }}
        >
          <span>Become a Stockist / Distributor</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
};
