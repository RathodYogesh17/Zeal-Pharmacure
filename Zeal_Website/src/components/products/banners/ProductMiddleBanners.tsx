import React, { useMemo } from 'react';
import { useSiteSettings } from '../../../context/SiteSettingsContext';
import { resolveProductBanners } from '../../../utils/productBannerMatcher';
import type { IProduct } from '../../../types';
import { PromoBannerCard } from './PromoBannerCard';
import { AutoSnapCarousel } from '../../common/AutoSnapCarousel';
import './ProductBanners.css';

export interface ProductMiddleBannersProps {
  products?: IProduct[];
  onEnquireProduct?: (p: IProduct) => void;
  onOpenFranchise: () => void;
}

export const ProductMiddleBanners: React.FC<ProductMiddleBannersProps> = ({
  products = [],
  onEnquireProduct,
  onOpenFranchise,
}) => {
  const { settings } = useSiteSettings();
  const banners = useMemo(() => resolveProductBanners(products, settings), [products, settings]);

  const middleList = [
    banners.chronicCare,
    banners.dermaTrichology,
    banners.respiratoryLine,
  ];

  const handleBannerAction = (product: IProduct | null) => {
    if (product && onEnquireProduct) {
      onEnquireProduct(product);
    } else {
      onOpenFranchise();
    }
  };

  return (
    <section className="zp-container zp-section-compact zp-products-promo-section" style={{ marginTop: '40px' }}>
      <AutoSnapCarousel
        itemCount={middleList.length}
        intervalMs={5000}
        trackClassName="zp-middle-banners-grid"
      >
        {middleList.map((banner, idx) => (
          <PromoBannerCard
            key={banner.product?._id || banner.title || idx}
            banner={banner}
            variant="middle"
            onAction={handleBannerAction}
          />
        ))}
      </AutoSnapCarousel>
    </section>
  );
};
