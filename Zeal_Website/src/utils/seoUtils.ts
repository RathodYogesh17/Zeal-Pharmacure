import { useEffect } from 'react';
import type { IProduct, IFaqItem } from '../types';
import { getProductPackDisplay, getProductStockDisplay } from './pharmaUtils';
import { getOptimizedProductImageUrl } from './mediaUtils';
import {
  buildProductImageAltText,
  buildProductSeoMeta,
  resolveProductIndicationMeta,
} from './productSeoRules.js';

export const SITE_ORIGIN = 'https://zealpharmacure.com';
export const DEFAULT_SITE_LOGO = `${SITE_ORIGIN}/favicon-192x192.png`;
export const DEFAULT_SEO_TITLE = 'Zeal Pharmacure | Pharmaceutical Stockist & Distribution';
export const DEFAULT_SEO_DESCRIPTION =
  'Zeal Pharmacure, Surat is an ISO 9001:2015 certified pharmaceutical marketing and distribution company offering 130+ formulations for stockist partners in India.';

export interface PageSeoConfig {
  title: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'product' | 'article';
  imageUrl?: string;
  imageAlt?: string;
  noIndex?: boolean;
  structuredData?: Record<string, unknown> | null;
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

const upsertMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
  if (typeof document === 'undefined' || !content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonicalLink = (href: string) => {
  if (typeof document === 'undefined' || !href) return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const removeSchemaTag = (id = 'zp-dynamic-seo-schema') => {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (existing) existing.remove();
};

const upsertSchemaTag = (data: Record<string, unknown>, id = 'zp-dynamic-seo-schema') => {
  if (typeof document === 'undefined') return;
  let scriptTag = document.getElementById(id) as HTMLScriptElement | null;
  if (!scriptTag) {
    scriptTag = document.createElement('script');
    scriptTag.id = id;
    scriptTag.type = 'application/ld+json';
    document.head.appendChild(scriptTag);
  }
  scriptTag.text = JSON.stringify(data);
};

export const normalizeCanonicalUrl = (canonicalPath?: string): string => {
  if (!canonicalPath || canonicalPath === '/') return `${SITE_ORIGIN}/`;
  if (canonicalPath.startsWith('http://') || canonicalPath.startsWith('https://')) return canonicalPath;
  return `${SITE_ORIGIN}${canonicalPath.startsWith('/') ? '' : '/'}${canonicalPath}`;
};

export const applyPageSeo = (config: PageSeoConfig) => {
  if (typeof document === 'undefined') return;

  const title = config.title || DEFAULT_SEO_TITLE;
  const description = config.description || DEFAULT_SEO_DESCRIPTION;
  const canonicalUrl = normalizeCanonicalUrl(config.canonicalPath);
  const imageUrl = config.imageUrl || DEFAULT_SITE_LOGO;
  const imageAlt = config.imageAlt || title;
  const ogType = config.ogType || 'website';

  document.title = title;
  upsertCanonicalLink(canonicalUrl);
  upsertMetaTag(
    'name',
    'robots',
    config.noIndex
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1'
  );

  upsertMetaTag('name', 'description', description);
  if (config.keywords) {
    upsertMetaTag('name', 'keywords', config.keywords);
  }

  upsertMetaTag('property', 'og:type', ogType);
  upsertMetaTag('property', 'og:site_name', 'Zeal Pharmacure');
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:image', imageUrl);
  upsertMetaTag('property', 'og:image:alt', imageAlt);

  upsertMetaTag('name', 'twitter:card', imageUrl === DEFAULT_SITE_LOGO ? 'summary' : 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);
  upsertMetaTag('name', 'twitter:image', imageUrl);

  if (config.structuredData) {
    upsertSchemaTag(config.structuredData);
  } else {
    removeSchemaTag();
  }
};

export const usePageSeo = (config: PageSeoConfig | null) => {
  const serialized = config ? JSON.stringify(config) : '';

  useEffect(() => {
    if (!config) return;
    applyPageSeo(config);
    return () => {
      removeSchemaTag();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized]);
};

/**
 * Generates factual, DB-grounded Product FAQs shared between the UI and JSON-LD FAQPage schema.
 */
export const buildProductFaqItems = (product: IProduct, categoryName: string): ProductFaqItem[] => {
  const packDisplay = getProductPackDisplay(product.packaging, product.packSize);
  const stockInfo = getProductStockDisplay(product.availabilityStatus);
  const compositionText = product.composition || product.genericName || 'Verified pharmaceutical composition';
  const { usesSummary } = resolveProductIndicationMeta(product, categoryName);
  const mrpText =
    product.mrp && Number(product.mrp) > 0
      ? `Rs. ${Number(product.mrp).toLocaleString('en-IN')}`
      : 'Shared on trade enquiry';

  const items: ProductFaqItem[] = [
    {
      question: `What is ${product.name} used for?`,
      answer: `${product.name} (${compositionText}) is indicated for ${usesSummary} under Zeal Pharmacure's ${categoryName} portfolio.`,
    },
    {
      question: `What is the composition of ${product.name}?`,
      answer: `${product.name} is formulated with ${compositionText}${
        product.dosageForm ? ` in ${product.dosageForm} form` : ''
      } under the ${categoryName} portfolio marketed by Zeal Pharmacure, Surat.`,
    },
    {
      question: `What is the pack size and MRP of ${product.name}?`,
      answer: `${product.name} is supplied in ${packDisplay} packaging. The listed MRP is ${mrpText} (current availability: ${stockInfo.label}). Wholesale trade pricing is shared directly upon authorized stockist or bulk enquiry.`,
    },
  ];

  if (product.howToUse?.trim() || product.shortDescription?.trim() || product.description?.trim()) {
    const usageSummary =
      product.howToUse?.trim() ||
      product.shortDescription?.trim() ||
      product.description?.trim() ||
      '';
    if (usageSummary) {
      items.push({
        question: `What are the usage and storage details for ${product.name}?`,
        answer: `${usageSummary.slice(0, 260)}${usageSummary.length > 260 ? '...' : ''}${
          product.storage?.trim() ? ` Storage: ${product.storage.trim()}.` : ''
        } Always confirm directions with a qualified healthcare professional and the product carton.`,
      });
    }
  }

  items.push({
    question: `How can stockists or wholesale buyers order ${product.name} from Zeal Pharmacure?`,
    answer: `Licensed stockists, distributors, pharmacies, and institutional buyers can submit a Wholesale / Bulk Purchase Enquiry directly on this page, connect on WhatsApp (+91 9909160190), or email zealpharmacure@gmail.com for order confirmation from our Surat, Gujarat distribution hub.`,
  });

  return items;
};

/**
 * Builds a clean schema.org FAQPage node from visible FAQ entries.
 */
export const buildFaqPageSchema = (
  faqs: Array<{ question: string; answer: string }>
): Record<string, unknown> | null => {
  const validFaqs = (faqs || []).filter((f) => f?.question?.trim() && f?.answer?.trim());
  if (validFaqs.length === 0) return null;

  return {
    '@type': 'FAQPage',
    mainEntity: validFaqs.map((f) => ({
      '@type': 'Question',
      name: f.question.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer.trim(),
      },
    })),
  };
};

export const buildProductSeoPayload = (
  product: IProduct,
  categoryName: string,
  imageUrl: string,
  categorySlug?: string
): PageSeoConfig => {
  const slugOrId = product.slug || product._id;
  const canonicalPath = `/products/${slugOrId}`;
  const canonicalUrl = normalizeCanonicalUrl(canonicalPath);
  const packDisplay = getProductPackDisplay(product.packaging, product.packSize);
  const composition = product.composition || product.genericName || '';
  const { title, description, keywords, usesSummary } = buildProductSeoMeta(product, categoryName);

  const availabilitySchema =
    product.availabilityStatus === 'OUT_OF_STOCK'
      ? 'https://schema.org/OutOfStock'
      : product.availabilityStatus === 'LIMITED_STOCK'
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/InStock';

  const faqItems = buildProductFaqItems(product, categoryName);

  const additionalProperty = [
    composition ? { '@type': 'PropertyValue', name: 'Composition', value: composition } : null,
    usesSummary ? { '@type': 'PropertyValue', name: 'Therapeutic Uses', value: usesSummary } : null,
    product.dosageForm ? { '@type': 'PropertyValue', name: 'Dosage Form', value: product.dosageForm } : null,
    packDisplay ? { '@type': 'PropertyValue', name: 'Pack Size', value: packDisplay } : null,
    categoryName ? { '@type': 'PropertyValue', name: 'Therapeutic Category', value: categoryName } : null,
    product.storage ? { '@type': 'PropertyValue', name: 'Storage', value: product.storage } : null,
  ].filter(Boolean);

  const galleryImgs = Array.isArray(product.mediaGallery)
    ? product.mediaGallery
        .map((m) => (typeof m === 'string' ? m : m?.url))
        .filter(Boolean)
        .map((raw) => getOptimizedProductImageUrl(raw, 'detail', DEFAULT_SITE_LOGO))
    : [];
  const schemaImages = Array.from(new Set([imageUrl, ...galleryImgs].filter(Boolean))).slice(0, 5);

  const productSchema: Record<string, unknown> = {
    '@type': 'Product',
    '@id': `${canonicalUrl}#product`,
    mainEntityOfPage: canonicalUrl,
    name: product.name,
    url: canonicalUrl,
    image: schemaImages,
    description,
    category: categoryName,
    sku: product.productCode || slugOrId,
    brand: {
      '@type': 'Brand',
      name: 'Zeal Pharmacure',
      url: SITE_ORIGIN,
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'Zeal Pharmacure',
      url: SITE_ORIGIN,
    },
    additionalProperty,
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'INR',
      price: product.mrp || 0,
      priceValidUntil: '2027-12-31',
      availability: availabilitySchema,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Zeal Pharmacure',
        url: SITE_ORIGIN,
      },
    },
  };

  if (product.totalReviews && Number(product.totalReviews) > 0 && product.averageRating) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(product.averageRating),
      reviewCount: Number(product.totalReviews),
    };
  }

  const breadcrumbSchema = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_ORIGIN}/products` },
      {
        '@type': 'ListItem',
        position: 3,
        name: categoryName,
        item: categorySlug ? `${SITE_ORIGIN}/products/category/${categorySlug}` : `${SITE_ORIGIN}/products`,
      },
      { '@type': 'ListItem', position: 4, name: product.name, item: canonicalUrl },
    ],
  };

  const faqSchema = buildFaqPageSchema(faqItems);

  return {
    title,
    description,
    keywords,
    canonicalPath,
    ogType: 'product',
    imageUrl,
    imageAlt: buildProductImageAltText(product, categoryName, 'packshot'),
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [productSchema, breadcrumbSchema, ...(faqSchema ? [faqSchema] : [])],
    },
  };
};

/**
 * Builds an ItemList JSON-LD graph of featured/catalog products (no visible UI changes)
 * so Google Search can surface rich product thumbnails and links for brand queries.
 */
export const buildProductListSchema = (
  products: IProduct[],
  listName: string,
  canonicalPath: string
): Record<string, unknown> | null => {
  const valid = [...(products || [])]
    .filter((p) => p?.name && (p.slug || p._id))
    .sort((a, b) => {
      const aImg = a?.featuredImage ? 2 : 0;
      const bImg = b?.featuredImage ? 2 : 0;
      const aStock = a?.availabilityStatus !== 'OUT_OF_STOCK' ? 1 : 0;
      const bStock = b?.availabilityStatus !== 'OUT_OF_STOCK' ? 1 : 0;
      return bImg + bStock - (aImg + aStock);
    })
    .slice(0, 12);
  if (valid.length === 0) return null;

  const listUrl = normalizeCanonicalUrl(canonicalPath);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    url: listUrl,
    numberOfItems: valid.length,
    itemListElement: valid.map((p, idx) => {
      const pUrl = `${SITE_ORIGIN}/products/${p.slug || p._id}`;
      const imgUrl = p.featuredImage
        ? getOptimizedProductImageUrl(p.featuredImage, 'detail', DEFAULT_SITE_LOGO)
        : DEFAULT_SITE_LOGO;
      const { usesSummary } = resolveProductIndicationMeta(p);
      const desc = [
        p.name,
        p.composition || p.genericName ? `Composition: ${p.composition || p.genericName}` : '',
        usesSummary ? `Uses: ${usesSummary}` : '',
        'Zeal Pharmacure, Surat',
      ]
        .filter(Boolean)
        .join(' — ');

      return {
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Product',
          name: p.name,
          url: pUrl,
          image: imgUrl,
          description: desc,
          brand: {
            '@type': 'Brand',
            name: 'Zeal Pharmacure',
            url: SITE_ORIGIN,
          },
          offers: {
            '@type': 'Offer',
            url: pUrl,
            priceCurrency: 'INR',
            price: p.mrp && Number(p.mrp) > 0 ? Number(p.mrp) : 0,
            availability:
              p.availabilityStatus === 'OUT_OF_STOCK'
                ? 'https://schema.org/OutOfStock'
                : 'https://schema.org/InStock',
            seller: {
              '@type': 'Organization',
              name: 'Zeal Pharmacure',
              url: SITE_ORIGIN,
            },
          },
        },
      };
    }),
  };
};

/**
 * Combines Home featured ItemList schema and visible Homepage FAQPage schema into one @graph.
 */
export const buildHomeSeoStructuredData = (
  products: IProduct[],
  faqs: IFaqItem[]
): Record<string, unknown> | null => {
  const graphNodes: Record<string, unknown>[] = [];
  const itemList = buildProductListSchema(products, 'Featured Pharmaceutical Formulations — Zeal Pharmacure', '/');
  if (itemList) {
    const { ['@context']: _ctx, ...rest } = itemList;
    graphNodes.push(rest);
  }
  const faqSchema = buildFaqPageSchema(faqs);
  if (faqSchema) {
    graphNodes.push(faqSchema);
  }
  if (graphNodes.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };
};
