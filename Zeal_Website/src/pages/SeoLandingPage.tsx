import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Award, CheckCircle2, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { productService } from '../api/productService';
import type { IFaqItem, IProduct } from '../types';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  Breadcrumb,
  FaqAccordion,
  ProductGrid,
  QuickCallbackStrip,
} from '../components/common';
import { SingleProductEnquiryModal } from '../components/modals';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { buildWhatsAppBusinessUrl, readTimedCache, writeTimedCache } from '../utils/pharmaUtils';
import {
  filterProductsForLanding,
  findSeoLandingPage,
  SEO_LANDING_PAGES,
  type SeoLandingKind,
} from '../utils/seoLandingCatalog.js';
import {
  buildFaqPageSchema,
  buildProductListSchema,
  SITE_ORIGIN,
  usePageSeo,
} from '../utils/seoUtils';

interface SeoLandingPageProps {
  kind: SeoLandingKind;
}

const PRODUCT_CACHE_KEY = 'zeal_products_cache_v2';

export const SeoLandingPage: React.FC<SeoLandingPageProps> = ({ kind }) => {
  const params = useParams<{ regionSlug?: string; therapySlug?: string }>();
  const slug = kind === 'stockist' ? params.regionSlug : params.therapySlug;
  const landing = useMemo(() => findSeoLandingPage(kind, slug), [kind, slug]);

  const navigate = useNavigate();
  const { openFranchiseModal, settings } = useSiteSettings();
  const [products, setProducts] = useState<IProduct[]>(() => {
    const cached = readTimedCache<IProduct[]>(PRODUCT_CACHE_KEY);
    return Array.isArray(cached) ? cached : [];
  });
  const [loading, setLoading] = useState<boolean>(products.length === 0);
  const [singleEnquiryProduct, setSingleEnquiryProduct] = useState<IProduct | null>(null);

  useEffect(() => {
    let active = true;
    const cached = readTimedCache<IProduct[]>(PRODUCT_CACHE_KEY);
    const hasValidCache = Array.isArray(cached) && cached.length > 6;
    if (hasValidCache && active) {
      setProducts(cached);
      setLoading(false);
    }

    productService
      .getProducts({ limit: 1000, sort: 'name' })
      .then((res) => {
        if (!active) return;
        const fresh = res?.products || [];
        if (fresh.length > 0) {
          setProducts(fresh);
          writeTimedCache(PRODUCT_CACHE_KEY, fresh);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const matchedProducts = useMemo(
    () => filterProductsForLanding(products, landing),
    [products, landing]
  );

  const faqItems: IFaqItem[] = useMemo(() => {
    if (!landing) return [];
    return landing.faqs.map((faq, idx) => ({
      _id: `${landing.slug}-faq-${idx}`,
      category: landing.kind === 'stockist' ? 'Stockist' : 'Formulations',
      question: faq.q,
      answer: faq.a,
    }));
  }, [landing]);

  const structuredData = useMemo(() => {
    if (!landing) return null;
    const graph: Record<string, unknown>[] = [];
    const listSchema = buildProductListSchema(matchedProducts, landing.h1, landing.routePath);
    if (listSchema) {
      const { ['@context']: _ctx, ...rest } = listSchema;
      graph.push(rest);
    }
    const faqSchema = buildFaqPageSchema(faqItems);
    if (faqSchema) graph.push(faqSchema);
    if (landing.kind === 'stockist') {
      graph.push({
        '@type': 'Service',
        name: landing.h1,
        provider: { '@type': 'Organization', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
        areaServed: landing.cities || ['India'],
        serviceType: 'Pharmaceutical Wholesale Distribution & Stockist Partnership',
      });
    }
    return graph.length > 0 ? { '@context': 'https://schema.org', '@graph': graph } : null;
  }, [landing, matchedProducts, faqItems]);

  usePageSeo(
    landing
      ? {
          title: landing.title,
          description: landing.description,
          keywords: landing.keywords,
          canonicalPath: landing.routePath,
          structuredData,
        }
      : null
  );

  if (!landing) {
    return <Navigate to={kind === 'stockist' ? '/stockist-enquiry' : '/products'} replace />;
  }

  const phoneDisplay = settings.salesHelpline || settings.phone || '+91 9909160190';
  const waHref = buildWhatsAppBusinessUrl(
    settings.whatsappNumber || phoneDisplay,
    `Hello Zeal Pharmacure! Enquiring about ${landing.badge}. Please share PTR/PTS price list & terms.`
  );

  const siblingHubs = SEO_LANDING_PAGES.filter(
    (entry) => entry.kind === landing.kind && entry.slug !== landing.slug
  );

  return (
    <div className="zp-landing-page">
      {/* 1. Dark Unified App-Grade Hero */}
      <section className="zp-landing-hero">
        <div className="container">
          <Breadcrumb
            items={[
              { label: 'Home', href: '/' },
              {
                label: landing.kind === 'stockist' ? 'Stockist Network' : 'Products',
                href: landing.kind === 'stockist' ? '/stockist-enquiry' : '/products',
              },
              { label: landing.badge },
            ]}
          />

          <div className="zp-landing-hero-badge">
            <Sparkles size={13} />
            <span>{landing.badge}</span>
          </div>

          <h1 className="zp-landing-hero-title">{landing.h1}</h1>
          <p className="zp-landing-hero-desc">{landing.intro}</p>

          <div className="zp-landing-cta-row">
            <button
              type="button"
              onClick={openFranchiseModal}
              className="zp-landing-cta-primary"
            >
              <Award size={16} />
              <span>Apply / Get PTR &amp; PTS List</span>
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="zp-landing-cta-wa"
            >
              <WhatsAppIcon size={16} />
              <span>WhatsApp Trade Desk</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Key Coverage & Highlights Strip */}
      <section className="zp-landing-highlights-sec">
        <div className="container">
          <div className="zp-landing-highlights-grid">
            {landing.highlights.map((text) => (
              <div key={text} className="zp-landing-highlight-card">
                <CheckCircle2 size={17} className="zp-landing-highlight-icon" />
                <span>{text}</span>
              </div>
            ))}
          </div>

          {landing.cities && landing.cities.length > 0 && (
            <div className="zp-landing-cities-wrap">
              <span className="zp-landing-cities-label">
                <MapPin size={14} /> Dispatch Coverage:
              </span>
              {landing.cities.map((city) => (
                <span key={city} className="zp-landing-city-pill">
                  {city}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Matching Pharmaceutical Portfolio */}
      <section className="zp-landing-catalog-sec">
        <div className="container">
          <div className="zp-landing-sec-head">
            <div>
              <h2>
                {landing.kind === 'stockist'
                  ? 'High-Rotation Stockist Formulations'
                  : `Recommended Formulations — ${landing.badge}`}
              </h2>
              <p>
                {matchedProducts.length} formulations matched from our WHO-GMP quality portfolio
              </p>
            </div>
            <Link to="/products" className="zp-landing-viewall-link">
              <span>Full Catalog</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <ProductGrid
            products={matchedProducts}
            loading={loading}
            skeletonCount={4}
            onEnquire={(prod) => setSingleEnquiryProduct(prod)}
            onViewDossier={(prod) => navigate(`/products/${prod.slug || prod._id}`)}
            onViewDetails={(prod) => navigate(`/products/${prod.slug || prod._id}`)}
          />
        </div>
      </section>

      {/* 4. Instant Wholesale Callback Capture */}
      <section className="zp-landing-callback-sec">
        <div className="container">
          <QuickCallbackStrip
            source="WEBSITE"
            heading={`Request ${landing.badge} Wholesale Rate Sheet`}
            subheading="Share your mobile and city — our Surat distribution desk calls back with PTR/PTS rates."
          />
        </div>
      </section>

      {/* 5. Cross-Navigation to Sibling Regions / Therapies */}
      {siblingHubs.length > 0 && (
        <section className="zp-landing-siblings-sec">
          <div className="container">
            <h3 className="zp-landing-siblings-title">
              {landing.kind === 'stockist'
                ? 'Explore Other State Distribution Hubs'
                : 'Explore Other Therapeutic Categories'}
            </h3>
            <div className="zp-landing-siblings-pills">
              {siblingHubs.map((hub) => (
                <Link key={hub.slug} to={hub.routePath} className="zp-landing-sibling-pill">
                  <span>{hub.badge}</span>
                  <ArrowRight size={13} />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. FAQs & PreFooter */}
      <FaqAccordion
        faqs={faqItems}
        badge={landing.badge}
        title="Wholesale & Product Queries"
        subtitle={`Common questions about ${landing.badge}`}
      />

      <PreFooterBanner
        heading="Grow Your Distribution Business with Zeal Pharmacure"
        primaryCtaText="Become a Stockist / Distributor"
      />

      <SingleProductEnquiryModal
        product={singleEnquiryProduct}
        onClose={() => setSingleEnquiryProduct(null)}
      />
    </div>
  );
};
