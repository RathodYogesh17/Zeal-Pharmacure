import React from 'react';
import { Pill } from 'lucide-react';
import { PageLoader } from '../PageLoader';

export interface ProductSkeletonGridProps {
  count?: number;
  mode?: 'cards' | 'spinner';
  spinnerText?: string;
  columns?: string;
}

export const ProductSkeletonGrid: React.FC<ProductSkeletonGridProps> = ({
  count = 4,
  mode = 'cards',
  spinnerText = 'Loading Formulations...',
}) => {
  if (mode === 'spinner') {
    return (
      <PageLoader
        title={spinnerText}
        icon={<Pill size={26} color="#7C3AED" />}
        padding="60px 0"
      />
    );
  }

  return (
    <div className="zp-grid-products">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          style={{
            background: '#FFFFFF',
            borderRadius: '18px',
            border: '1.5px solid #F1F5F9',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
          }}
        >
          {/* Image Placeholder */}
          <div
            style={{
              height: '190px',
              background: 'linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%)',
              backgroundSize: '200% 100%',
              animation: 'zpShimmer 1.4s ease-in-out infinite',
            }}
          />

          {/* Content Placeholder */}
          <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
            {/* Category Pill Skeleton */}
            <div
              style={{
                width: '70px',
                height: '18px',
                borderRadius: '999px',
                background: 'linear-gradient(90deg, #EDE9FE 25%, #DDD6FE 50%, #EDE9FE 75%)',
                backgroundSize: '200% 100%',
                animation: 'zpShimmer 1.4s ease-in-out infinite',
              }}
            />

            {/* Title Skeleton */}
            <div
              style={{
                height: '18px',
                width: '85%',
                borderRadius: '6px',
                background: 'linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%)',
                backgroundSize: '200% 100%',
                animation: 'zpShimmer 1.4s ease-in-out infinite',
              }}
            />

            {/* Composition Skeleton */}
            <div
              style={{
                height: '12px',
                width: '65%',
                borderRadius: '4px',
                background: 'linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%)',
                backgroundSize: '200% 100%',
                animation: 'zpShimmer 1.4s ease-in-out infinite',
              }}
            />

            {/* Spacer */}
            <div style={{ flex: 1, minHeight: '12px' }} />

            {/* Action Buttons Skeleton */}
            <div style={{ display: 'flex', gap: '8px', paddingTop: '8px', borderTop: '1px solid #F8FAFC' }}>
              <div
                style={{
                  flex: 1,
                  height: '36px',
                  borderRadius: '10px',
                  background: '#F1F5F9',
                }}
              />
              <div
                style={{
                  width: '42px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#EDE9FE',
                  opacity: 0.6,
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
