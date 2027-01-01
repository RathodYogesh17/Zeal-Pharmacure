import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Pill } from 'lucide-react';
import { usePageSeo } from '../utils/seoUtils';

export const NotFoundPage: React.FC = () => {
  const location = useLocation();

  usePageSeo({
    title: '404 — Page Not Found | Zeal Pharmacure',
    description:
      'The requested page could not be found on Zeal Pharmacure. Return to our homepage.',
    canonicalPath: location.pathname || '/',
    noIndex: true,
  });

  return (
    <section className="zp-404-section" aria-label="Page not found">
      <div className="container">
        <div className="zp-404-stage">
          <div className="zp-404-glow" aria-hidden="true" />

          <div className="zp-404-emblem" aria-hidden="true">
            <Pill size={24} strokeWidth={2.2} />
          </div>

          <div className="zp-404-code" aria-hidden="true">
            <span>4</span>
            <span className="zp-404-code-zero">0</span>
            <span>4</span>
          </div>

          <h1 className="zp-404-title">Page Not Found</h1>

          <p className="zp-404-desc">
            The page you are looking for doesn&apos;t exist or may have been moved.
          </p>

          <Link to="/" className="zp-404-back-btn">
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
