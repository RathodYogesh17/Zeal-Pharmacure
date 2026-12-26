import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, ArrowRight, X } from 'lucide-react';
import {
  clearRecentlyViewedProducts,
  readRecentlyViewedProducts,
  type IRecentlyViewedItem,
} from '../../utils/pharmaUtils';
import { getOptimizedProductImageUrl } from '../../utils/mediaUtils';

export interface RecentlyViewedStripProps {
  excludeSlug?: string;
  compact?: boolean;
  nested?: boolean;
  className?: string;
}

/**
 * Reusable horizontal swipeable shelf showing medicines recently viewed by the visitor.
 * Returns null cleanly when no browsing history exists yet.
 */
export const RecentlyViewedStrip: React.FC<RecentlyViewedStripProps> = ({
  excludeSlug,
  compact = false,
  nested = false,
  className = '',
}) => {
  const [items, setItems] = useState<IRecentlyViewedItem[]>(() =>
    readRecentlyViewedProducts(excludeSlug)
  );

  useEffect(() => {
    setItems(readRecentlyViewedProducts(excludeSlug));
    const syncHistory = () => setItems(readRecentlyViewedProducts(excludeSlug));
    window.addEventListener('focus', syncHistory);
    return () => window.removeEventListener('focus', syncHistory);
  }, [excludeSlug]);

  if (items.length === 0) return null;

  const handleClear = () => {
    clearRecentlyViewedProducts();
    setItems([]);
  };

  return (
    <section
      className={`zp-recent-strip ${compact ? 'is-compact' : ''} ${nested ? 'is-nested' : ''} ${className}`.trim()}
      aria-label="Recently Viewed Medicines"
    >
      <div className={nested ? undefined : 'container'}>
        <div className="zp-recent-header">
          <div className="zp-recent-title-wrap">
            <span className="zp-recent-icon-badge" aria-hidden="true">
              <History size={14} />
            </span>
            <div>
              <h2 className="zp-recent-title">Recently Viewed Medicines</h2>
              <p className="zp-recent-subtitle">Continue comparing formulations you checked earlier</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="zp-recent-clear-btn"
            aria-label="Clear recently viewed medicines"
          >
            <X size={13} />
            <span>Clear</span>
          </button>
        </div>

        <div className="zp-hscroll-row zp-recent-rail" role="list">
          {items.map((item) => {
            const thumb = getOptimizedProductImageUrl(item.featuredImage, 'card', '/favicon-96x96.png');
            return (
              <Link
                key={item.slug}
                to={`/products/${item.slug}`}
                className="zp-recent-card"
                role="listitem"
              >
                <img
                  src={thumb}
                  alt={item.name}
                  className="zp-recent-card-img"
                  loading="lazy"
                  width={54}
                  height={54}
                />
                <div className="zp-recent-card-body">
                  <div className="zp-recent-card-top">
                    <span className="zp-recent-card-name">{item.name}</span>
                    {item.dosageForm && (
                      <span className="zp-recent-card-badge">{item.dosageForm}</span>
                    )}
                  </div>
                  <p className="zp-recent-card-sub">
                    {item.composition || item.categoryName || item.packaging || 'View dossier'}
                  </p>
                  <span className="zp-recent-card-cta">
                    <span>Open details</span>
                    <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
