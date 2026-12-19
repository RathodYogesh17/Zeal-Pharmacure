import React from 'react';
import { Loader2 } from 'lucide-react';

export interface PageLoaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  minHeight?: string;
  padding?: string;
  background?: string;
}

export const PageLoader: React.FC<PageLoaderProps> = ({
  title,
  subtitle,
  icon,
  minHeight,
  padding = '64px 24px',
  background = 'transparent',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight,
        padding,
        background,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div className="zp-loader-wrap">
        <div className="zp-loader-ring" />
        <div className="zp-loader-icon">
          {icon || <Loader2 size={26} color="#7C3AED" />}
        </div>
      </div>

      <h3
        style={{
          fontSize: '18px',
          fontWeight: 800,
          color: '#0F172A',
          margin: '0 0 6px 0',
          fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
        }}
      >
        {title}
      </h3>

      {subtitle && (
        <p
          style={{
            fontSize: '13.5px',
            color: '#64748B',
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
