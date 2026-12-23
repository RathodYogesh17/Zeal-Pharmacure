import React, { useMemo, useState } from 'react';
import { HelpCircle, ChevronDown, FlaskConical } from 'lucide-react';
import type { IProduct } from '../../types';
import { buildProductFaqItems } from '../../utils/seoUtils';

interface ProductDetailFaqProps {
  product: IProduct;
  categoryName: string;
}

export const ProductDetailFaq: React.FC<ProductDetailFaqProps> = ({ product, categoryName }) => {
  const faqItems = useMemo(() => buildProductFaqItems(product, categoryName), [product, categoryName]);
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      aria-label={`${product.name} Key Composition & FAQs`}
      style={{
        background: '#FFFFFF',
        border: '1.5px solid #E2E8F0',
        borderRadius: '20px',
        padding: 'clamp(18px, 3vw, 26px)',
        boxShadow: '0 6px 20px rgba(15, 23, 42, 0.04)',
        marginBottom: 'clamp(20px, 4vw, 32px)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: '#F5F3FF',
              border: '1px solid #DDD6FE',
              color: '#7C3AED',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <HelpCircle size={18} />
          </div>
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                fontSize: 'clamp(16px, 2vw, 19px)',
                fontWeight: 800,
                color: '#0F172A',
              }}
            >
              Product Summary &amp; Frequently Asked Questions
            </h2>
            <p style={{ margin: 0, fontSize: '12.5px', color: '#64748B' }}>
              Composition, pack details and wholesale trade enquiry reference for {product.name}
            </p>
          </div>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 11px',
            borderRadius: '999px',
            background: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#047857',
            fontSize: '11.5px',
            fontWeight: 700,
          }}
        >
          <FlaskConical size={12} />
          <span>{categoryName}</span>
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {faqItems.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.question}
              style={{
                borderRadius: '14px',
                border: isOpen ? '1.5px solid #DDD6FE' : '1px solid #E2E8F0',
                background: isOpen ? '#FAF5FF' : '#F8FAFC',
                overflow: 'hidden',
                transition: 'border-color 0.2s ease, background-color 0.2s ease',
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '13px 16px',
                  border: 'none',
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                  fontSize: 'clamp(13.5px, 1.5vw, 14.5px)',
                  fontWeight: 700,
                  color: '#0F172A',
                }}
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={16}
                  style={{
                    color: '#7C3AED',
                    flexShrink: 0,
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </button>
              {isOpen && (
                <div
                  style={{
                    padding: '0 16px 14px',
                    fontSize: '13.5px',
                    lineHeight: 1.65,
                    color: '#334155',
                  }}
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
