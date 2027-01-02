import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { buildHomeSeoStructuredData, usePageSeo, DEFAULT_SEO_DESCRIPTION, DEFAULT_SEO_TITLE } from '../utils/seoUtils';
import { readOfflineCache, readTimedCache, writeTimedCache } from '../utils/pharmaUtils';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { fallbackFaqs } from '../api/contentService';
import { productService } from '../api/productService';
import { categoryService } from '../api/categoryService';
import type { IProduct, ICategory } from '../types';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import { FaqAccordion, StatsBar } from '../components/common';
import { RecentlyViewedStrip } from '../components/common/RecentlyViewedStrip';
import { MobileAppQuickActions } from '../components/home/MobileAppQuickActions';
import {
  HomeHeroSlider,
  HomeCategoriesGrid,
  HomeFeaturedProducts,
  HomeWhyChooseUs,
  HomeCertifications,
  HomeTestimonialsSlider,
  HomeShowcaseCards,
} from '../components/home';

const SingleProductEnquiryModal = lazy(() =>
  import('../components/modals/SingleProductEnquiryModal').then((m) => ({ default: m.SingleProductEnquiryModal }))
);
const HomeStoryModal = lazy(() =>
  import('../components/home/HomeStoryModal').then((m) => ({ default: m.HomeStoryModal }))
);

const DEFAULT_HERO_IMAGES = [
  '/banners/banner_franchise_meeting.jpg',
  '/banners/banner_monopoly_handshake.jpg',
  '/banners/banner_bulk_stockist.jpg',
  '/banners/banner_promotional_kit.jpg',
];

const getFallbackSlides = () => [
  {
    title: 'Become an Authorized Stockist with Zeal Pharmacure',
    subtitle: 'Partner with Zeal Pharmacure to access a growing portfolio of quality pharmaceutical formulations, competitive wholesale opportunities and dedicated distribution support across India.',
    badge: 'QUALITY-FOCUSED WHOLESALE & STOCKIST DISTRIBUTION',
    ctaText: 'Become a Stockist',
    ctaLink: '/contact',
    secondaryCtaText: 'Explore Products',
    secondaryCtaLink: '/products',
    image: DEFAULT_HERO_IMAGES[0],
  },
  {
    title: 'Reliable Pharmaceutical Supply for Growing Distribution Businesses',
    subtitle: 'Access a wide range of pharmaceutical formulations with organized inventory management, reliable dispatch and distribution support.',
    badge: 'PAN-INDIA DISTRIBUTION NETWORK',
    ctaText: 'Explore Our Products',
    ctaLink: '/products',
    secondaryCtaText: 'Become a Stockist',
    secondaryCtaLink: '/contact',
    image: DEFAULT_HERO_IMAGES[1],
  },
  {
    title: 'Grow Your Pharmaceutical Business with Dedicated Partner Support',
    subtitle: 'Strengthen your market presence with promotional materials, product information resources and marketing support designed to help our distribution partners grow.',
    badge: 'PARTNER GROWTH & MARKETING SUPPORT',
    ctaText: 'Request Partner Support',
    ctaLink: '/contact',
    secondaryCtaText: 'View Our Products',
    secondaryCtaLink: '/products',
    image: DEFAULT_HERO_IMAGES[2],
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { openFranchiseModal, banners, certifications, faqs, faqTitle, faqDescription, testimonials, productCount } = useSiteSettings();

  const [enquiryProduct, setEnquiryProduct] = useState<IProduct | null>(null);
  const [showStoryModal, setShowStoryModal] = useState(false);

  const [categories, setCategories] = useState<ICategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [realProducts, setRealProducts] = useState<IProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const homeStructuredData = useMemo(
    () => buildHomeSeoStructuredData(realProducts, faqs && faqs.length > 0 ? faqs : fallbackFaqs),
    [realProducts, faqs]
  );

  usePageSeo({
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    canonicalPath: '/',
    structuredData: homeStructuredData,
  });

  // Combine CMS banners with default slides
  const heroSlides = useMemo(() => {
    const fallback = getFallbackSlides();
    if (!banners || banners.length === 0) return fallback;
    return banners.map((b, i) => {
      const isLegacyCopy = i === 0
        ? b.title?.startsWith('Partner with India')
        : i === 1
          ? b.title?.startsWith('Ready Bulk Stock with Pan-India Distribution Network')
          : i === 2 && b.title?.startsWith('Accelerate Prescriptions with Free Visual Aids & Detailing Kits');
      const defaultSlide = fallback[i] || fallback[0];
      return {
        title: isLegacyCopy ? defaultSlide.title : b.title || defaultSlide.title,
        subtitle: isLegacyCopy
          ? defaultSlide.subtitle
          : b.subtitle ? b.subtitle.replace(/500\+/g, `${productCount}+`).replace(/250\+/g, `${productCount}+`) : defaultSlide.subtitle,
        badge: isLegacyCopy ? defaultSlide.badge : b.badge || defaultSlide.badge,
        ctaText: isLegacyCopy || !b.ctaText ? defaultSlide.ctaText : b.ctaText,
        ctaLink: b.ctaLink || '/contact',
        secondaryCtaText: isLegacyCopy ? defaultSlide.secondaryCtaText : b.secondaryCtaText,
        secondaryCtaLink: isLegacyCopy ? defaultSlide.secondaryCtaLink : b.secondaryCtaLink,
        image: b.imageUrl && !b.imageUrl.includes('unsplash') && (b.imageUrl.startsWith('http') || b.imageUrl.startsWith('/'))
          ? b.imageUrl
          : DEFAULT_HERO_IMAGES[i % DEFAULT_HERO_IMAGES.length],
      };
    });
  }, [banners, productCount]);

  useEffect(() => {
    let isMounted = true;
    const CAT_CACHE_KEY = 'zeal_home_categories';
    const PROD_CACHE_KEY = 'zeal_home_featured_v2';
    try {
      localStorage.removeItem('zeal_home_featured');
    } catch {
      // ignore storage errors
    }

    // Load categories (from cache first, then API; offline preserves cache)
    const cachedCats = readTimedCache<ICategory[]>(CAT_CACHE_KEY) || readOfflineCache<ICategory[]>(CAT_CACHE_KEY);
    if (cachedCats && cachedCats.length > 0) {
      if (isMounted) { setCategories(cachedCats); setCategoriesLoading(false); }
    }
    categoryService.getCategories()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setCategories(data);
          setCategoriesLoading(false);
          writeTimedCache(CAT_CACHE_KEY, data);
        }
      })
      .catch(() => {
        if (isMounted) {
          if (!cachedCats || cachedCats.length === 0) setCategories([]);
          setCategoriesLoading(false);
        }
      });

    // Load featured products (from cache first, then API; offline preserves cache)
    const cachedProds = readTimedCache<IProduct[]>(PROD_CACHE_KEY) || readOfflineCache<IProduct[]>(PROD_CACHE_KEY);
    const hasValidProds = Array.isArray(cachedProds) && cachedProds.length > 0 && !String(cachedProds[0]?._id || '').startsWith('prod-');
    if (hasValidProds) {
      if (isMounted) { setRealProducts(cachedProds); setProductsLoading(false); }
    }
    productService.getProducts({ limit: 4 })
      .then((res) => {
        const prods = (res?.products || []).filter((p) => !String(p?._id || '').startsWith('prod-'));
        if (isMounted) {
          setRealProducts(prods);
          setProductsLoading(false);
          if (prods.length > 0) writeTimedCache(PROD_CACHE_KEY, prods);
        }
      })
      .catch(() => {
        if (isMounted) {
          if (!hasValidProds) setRealProducts([]);
          setProductsLoading(false);
        }
      });

    return () => { isMounted = false; };
  }, []);

  return (
    <div style={{ background: '#FFFFFF', color: '#1E293B', overflowX: 'hidden' }}>
      {/* 1. Hero Section Slider */}
      <HomeHeroSlider
        slides={heroSlides}
        onOpenFranchiseModal={openFranchiseModal}
        onOpenStoryModal={() => setShowStoryModal(true)}
      />

      {/* 2. Key Trust & Statistics Floating Bar */}
      <StatsBar variant="cards" />

      {/* 2.5 Native Mobile App Quick Action Tiles (<= 768px only) */}
      <MobileAppQuickActions />

      {/* 3. Therapeutic Segments Categories Grid */}
      <HomeCategoriesGrid categories={categories} loading={categoriesLoading} />

      {/* 3.5 Recently Viewed Medicines Strip (only visible if visitor viewed a product) */}
      <RecentlyViewedStrip compact />

      {/* 4. Featured Formulations */}
      <HomeFeaturedProducts
        products={realProducts}
        loading={productsLoading}
        onEnquire={p => setEnquiryProduct(p)}
        onViewDossier={p => navigate(`/products/${p.slug || p._id}`)}
      />

      {/* 5. Why Choose Zeal Pharma Benefit Cards */}
      <HomeWhyChooseUs />

      {/* 6. Manufacturing Standards & Quality Accreditations */}
      <HomeCertifications certifications={certifications} />

      {/* 7. Doctor & Franchisee Testimonials Carousel */}
      <HomeTestimonialsSlider testimonials={testimonials} />

      {/* 8. B2B Monopoly & Distribution Showcase Cards */}
      <HomeShowcaseCards onOpenFranchiseModal={openFranchiseModal} />

      {/* 9. Franchise FAQ Accordion */}
      <FaqAccordion
        faqs={faqs}
        title={faqTitle}
        headerType="executive"
        subtitle={faqDescription}
      />

      {/* 10. Pre-Footer Monopoly Call-to-Action */}
      <PreFooterBanner />

      {/* Lazy Modals (loaded only when user opens them) */}
      {enquiryProduct && (
        <Suspense fallback={null}>
          <SingleProductEnquiryModal
            product={enquiryProduct}
            onClose={() => setEnquiryProduct(null)}
          />
        </Suspense>
      )}

      {showStoryModal && (
        <Suspense fallback={null}>
          <HomeStoryModal
            isOpen={showStoryModal}
            onClose={() => setShowStoryModal(false)}
            onOpenFranchiseModal={openFranchiseModal}
          />
        </Suspense>
      )}
    </div>
  );
};
