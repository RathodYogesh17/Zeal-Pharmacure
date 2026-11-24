import React from 'react';
import { Camera } from 'lucide-react';
import type { IProduct } from '../../types';
import { galleryService } from '../../api/galleryService';

interface VisualAidGalleryProps {
  product: IProduct;
}

export const VisualAidGallery: React.FC<VisualAidGalleryProps> = ({ product }) => {
  const galleryItems = Array.isArray(product.mediaGallery)
    ? product.mediaGallery.filter((item) => {
        if (!item) return false;
        return typeof item === 'string' ? item.trim().length > 0 : Boolean(item.url);
      })
    : [];

  if (galleryItems.length === 0) {
    return null;
  }

  // Display up to 3 angle images in a crisp presentation row
  const displayItems = galleryItems.slice(0, 3);

  return (
    <div style={{ marginTop: '10px', marginBottom: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
        <Camera size={11} style={{ color: '#6828DC' }} />
        <span style={{ fontSize: '9px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#475569' }}>
          Packshot Angles &amp; Packaging Presentation
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${displayItems.length}, 1fr)`,
          gap: '8px',
        }}
      >
        {displayItems.map((item, index) => {
          const rawUrl = typeof item === 'string' ? item : item.url;
          const imgUrl = galleryService.formatUrl(rawUrl);
          const caption = typeof item === 'string'
            ? `Packaging Angle 0${index + 1}`
            : item.title || item.altText || `Packaging Angle 0${index + 1}`;

          return (
            <div
              key={index}
              style={{
                background: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                padding: '6px',
                textAlign: 'center',
                boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  height: '75px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  background: '#F8FAFC',
                  borderRadius: '5px',
                  marginBottom: '4px',
                }}
              >
                <img
                  src={imgUrl}
                  alt={caption}
                  style={{
                    maxHeight: '70px',
                    maxWidth: '100%',
                    objectFit: 'contain',
                  }}
                  onError={(e) => {
                    (e.currentTarget as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: '8px',
                  fontWeight: 700,
                  color: '#334155',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                title={caption}
              >
                {caption}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
