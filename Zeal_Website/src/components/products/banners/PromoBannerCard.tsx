import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { IProduct } from '../../../types';
import type { MatchedBannerData } from '../../../utils/productBannerMatcher';
import './ProductBanners.css';

export interface PromoBannerCardProps {
  banner: MatchedBannerData;
  variant: 'middle' | 'bottom';
  onAction: (product: IProduct | null) => void;
}

export const PromoBannerCard: React.FC<PromoBannerCardProps> = ({
  banner,
  variant,
  onAction,
}) => {
  const isMiddle = variant === 'middle';
  const cardClass = isMiddle ? 'zp-middle-promo-card' : 'zp-bottom-promo-card';
  const contentClass = isMiddle ? 'zp-middle-promo-content' : 'zp-bottom-promo-content';
  const tagClass = isMiddle ? 'zp-middle-promo-tag' : 'zp-bottom-promo-tag';
  const titleClass = isMiddle ? 'zp-middle-promo-title' : 'zp-bottom-promo-title';
  const btnClass = isMiddle ? 'zp-middle-promo-btn' : 'zp-bottom-promo-btn';
  const imgWrapClass = isMiddle ? 'zp-middle-promo-img-wrap' : 'zp-bottom-promo-img-wrap';
  const imgClass = isMiddle ? 'zp-middle-promo-img' : 'zp-bottom-promo-img';

  return (
    <div
      className={cardClass}
      style={{
        background: banner.theme.bg,
        border: `1.5px solid ${banner.theme.border}`,
        boxShadow: banner.theme.shadow,
      }}
    >
      <div className={contentClass}>
        <div>
          <span className={tagClass} style={banner.theme.tagStyle}>
            {banner.badge}
          </span>
          <h3 className={titleClass}>{banner.title}</h3>
          {banner.desc && (
            <p className={isMiddle ? 'zp-middle-promo-desc' : 'zp-bottom-promo-desc'} title={banner.desc}>
              {banner.desc}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onAction(banner.product)}
          className={btnClass}
          style={{
            background: banner.theme.btnBg,
            boxShadow: banner.theme.btnShadow,
          }}
        >
          <span>ENQUIRE NOW</span>
          <ArrowRight size={14} />
        </button>
      </div>

      <div className={imgWrapClass}>
        <img
          src={banner.image}
          alt={banner.title}
          className={imgClass}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  );
};
