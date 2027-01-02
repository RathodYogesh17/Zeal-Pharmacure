import React from 'react';

export interface PageLoaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  minHeight?: string;
  padding?: string;
  background?: string;
}

/**
 * Native app-style Skeleton Shimmer screen loader shown during lazy route transitions.
 */
export const PageLoader: React.FC<PageLoaderProps> = ({
  title,
  subtitle,
  minHeight = '60vh',
  padding = '20px 16px',
  background = 'transparent',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      className="zp-skeleton-page-wrap"
      style={{ minHeight, padding, background }}
    >
      <div className="container zp-skeleton-container">
        <div className="zp-skeleton-hero zp-shimmer-box" />
        <div className="zp-skeleton-pill-row">
          <span className="zp-skeleton-chip zp-shimmer-box" />
          <span className="zp-skeleton-chip zp-shimmer-box" />
          <span className="zp-skeleton-chip zp-shimmer-box" />
          <span className="zp-skeleton-chip zp-shimmer-box" />
        </div>
        <div className="zp-skeleton-card-grid">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="zp-skeleton-card">
              <div className="zp-skeleton-card-img zp-shimmer-box" />
              <div className="zp-skeleton-card-line is-lg zp-shimmer-box" />
              <div className="zp-skeleton-card-line is-sm zp-shimmer-box" />
            </div>
          ))}
        </div>
        <p className="zp-skeleton-caption">
          {title}{subtitle ? ` • ${subtitle}` : ''}
        </p>
      </div>
    </div>
  );
};
