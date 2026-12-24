import React from 'react';
import { Camera } from 'lucide-react';
import type { IProduct } from '../../types';
import { VISUAL_AID_THEMES, type IVisualAidConfig } from './types';
import { getMediaUrl } from '../../utils/mediaUtils';
import { getDistinctGalleryUrls } from '../../utils/pharmaUtils';

interface VisualAidGalleryProps {
  product: IProduct;
  config?: IVisualAidConfig;
}

export const VisualAidGallery: React.FC<VisualAidGalleryProps> = ({ product, config }) => {
  const theme = config ? VISUAL_AID_THEMES[config.theme] || VISUAL_AID_THEMES.purple : VISUAL_AID_THEMES.purple;

  // Exclude featuredImage and duplicate URLs so gallery shows only distinct packshot angles
  const displayItems = getDistinctGalleryUrls(product);

  // When no distinct extra images exist, do not render empty or repetitive containers
  if (displayItems.length === 0) {
    return null;
  }

  const count = displayItems.length;

  const configMap = {
    1: { cardHeight: '120px', maxImgHeight: '108px', gap: '0px', maxWidth: '340px' },
    2: { cardHeight: '112px', maxImgHeight: '100px', gap: '12px', maxWidth: '100%' },
    3: { cardHeight: '104px', maxImgHeight: '92px', gap: '10px', maxWidth: '100%' },
    4: { cardHeight: '96px', maxImgHeight: '84px', gap: '8px', maxWidth: '100%' },
  };

  const currentConfig = configMap[count as 1 | 2 | 3 | 4] || configMap[3];

  return (
    <div style={{ marginTop: '2px', marginBottom: '10px' }}>
      {/* Section Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '7px' }}>
        <Camera size={13} style={{ color: theme.accent }} />
        <span style={{ fontSize: '9.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#334155' }}>
          Packshot Angles &amp; Packaging Presentation
        </span>
      </div>

      {/* Pure Image Grid (Zero text / captions below images - Clean visual presentation) */}
      <div
        style={{
          display: count === 1 ? 'flex' : 'grid',
          justifyContent: count === 1 ? 'center' : undefined,
          gridTemplateColumns: count > 1 ? `repeat(${count}, 1fr)` : undefined,
          gap: currentConfig.gap,
        }}
      >
        {displayItems.map((rawUrl, index) => {
          const imgUrl = getMediaUrl(rawUrl);

          return (
            <div
              key={index}
              style={{
                background: '#FFFFFF',
                border: '1.5px solid #E2E8F0',
                borderRadius: '10px',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
                height: currentConfig.cardHeight,
                width: count === 1 ? currentConfig.maxWidth : 'auto',
                overflow: 'hidden',
              }}
            >
              <img
                src={imgUrl}
                alt={`Packaging Angle ${index + 1}`}
                crossOrigin="anonymous"
                style={{
                  maxHeight: currentConfig.maxImgHeight,
                  maxWidth: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 4px 10px rgba(15, 23, 42, 0.12))',
                }}
                onError={(e) => {
                  (e.currentTarget as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
