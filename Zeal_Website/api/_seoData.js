import {
  buildProductImageAltText,
  buildProductSeoMeta,
  resolvePackDisplayText,
  resolveProductIndicationMeta,
} from '../src/utils/productSeoRules.js';
import { filterProductsForLanding, SEO_LANDING_PAGES } from '../src/utils/seoLandingCatalog.js';
import { PHARMA_GUIDES } from '../src/utils/pharmaGuidesCatalog.js';

export const SITE_ORIGIN = 'https://zealpharmacure.com';
export const SITE_LOGO = `${SITE_ORIGIN}/favicon-192x192.png`;
export const API_BASE = 'https://zeal-pharmacure-backend.vercel.app/api';

export const STATIC_ROUTES = {
  home: {
    path: '/',
    title: 'Zeal Pharmacure | Pharmaceutical Stockist & Distribution',
    description:
      'Zeal Pharmacure, Surat is an ISO 9001:2015 certified pharmaceutical marketing and distribution company offering 130+ formulations for stockist partners in India.',
    keywords:
      'Zeal Pharma, Zeal Pharmacure, Pharmaceutical Stockist Gujarat, Pharma Distributor Surat, Wholesale Medicine Distribution India, Authorized Stockist Zeal Pharmacure',
    heading: 'Zeal Pharmacure — Pharmaceutical Marketing & Wholesale Distribution',
  },
  products: {
    path: '/products',
    title: 'Pharmaceutical Formulations & Products Catalog | Zeal Pharmacure',
    description:
      'Explore over 130 branded pharmaceutical formulations from Zeal Pharmacure, Surat — tablets, capsules, syrups, creams, and nutraceuticals available for stockists and wholesale buyers across India.',
    keywords:
      'Zeal Pharmacure Products, Pharmaceutical Formulations Catalog, Wholesale Medicines Surat, Stockist Price List, Zeal Pharma Formulations',
    heading: 'Explore Our Pharmaceutical Product Portfolio',
  },
  about: {
    path: '/about',
    title: 'About Us | Zeal Pharmacure - Legacy & Quality Excellence',
    description:
      'Learn about Zeal Pharmacure in Surat, Gujarat — a pharmaceutical marketing and wholesale distribution company partnering with WHO-GMP certified manufacturers and ISO 9001:2015 quality management.',
    keywords: 'About Zeal Pharmacure, Zeal Pharmacure Surat Gujarat, ISO 9001:2015 Pharma Marketing',
    heading: 'About Zeal Pharmacure — Surat, Gujarat',
  },
  career: {
    path: '/career',
    title: 'Careers | Build Your Career with Zeal Pharmacure, Surat',
    description:
      'Explore career opportunities at Zeal Pharmacure in Surat, Gujarat across pharmaceutical sales, marketing, pharmacy compliance, accounts, and warehouse logistics.',
    keywords: 'Zeal Pharmacure Careers, Pharma Jobs Surat, Pharmacist Vacancy Surat',
    heading: 'Build Your Career with Zeal Pharmacure',
  },
  contact: {
    path: '/contact',
    title: 'Contact Us | Zeal Pharmacure - Business, Stockist & Distribution Enquiries',
    description:
      'Contact Zeal Pharmacure in Surat, Gujarat for authorized stockist partnerships, bulk pharmaceutical orders, and institutional healthcare enquiries across India.',
    keywords: 'Contact Zeal Pharmacure, Stockist Enquiry Surat, Wholesale Pharma Contact',
    heading: 'Connect with Zeal Pharmacure for Business & Distribution Enquiries',
  },
  'stockist-enquiry': {
    path: '/stockist-enquiry',
    title: 'Authorized Pharmaceutical Stockist & Wholesale Distributor Enquiry | Zeal Pharmacure, Surat',
    description:
      'Apply for authorized wholesale stockist and pharmaceutical distribution partnerships with Zeal Pharmacure, Surat across Gujarat, Maharashtra, Rajasthan, MP, UP, and Pan-India.',
    keywords:
      'Authorized Stockist Zeal Pharmacure, Pharmaceutical Wholesale Distributor Gujarat, Pharma Stockist Surat, Wholesale Medicine Distributor Maharashtra Rajasthan MP India',
    heading: 'Apply for Authorized Stockist & Wholesale Distribution Partnership',
  },
  'terms-and-conditions': {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions | Zeal Pharmacure',
    description:
      'Trade, website usage, and stockist partnership terms and conditions for Zeal Pharmacure, Surat, Gujarat.',
    heading: 'Terms & Conditions',
  },
  'privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy | Zeal Pharmacure',
    description:
      'How Zeal Pharmacure collects, protects, and manages enquiry, partner, and applicant information under applicable Indian data protection laws.',
    heading: 'Privacy Policy',
  },
  disclaimer: {
    path: '/disclaimer',
    title: 'Disclaimer | Zeal Pharmacure',
    description:
      'Medical reference, third-party WHO-GMP manufacturing partnership, and product information accuracy disclaimer for Zeal Pharmacure.',
    heading: 'Website & Regulatory Disclaimer',
  },
  'shipping-delivery-policy': {
    path: '/shipping-delivery-policy',
    title: 'Shipping & Delivery Policy | Zeal Pharmacure',
    description:
      'Wholesale pharmaceutical order verification, FEFO storage packaging, and dispatch schedule guidelines from Zeal Pharmacure, Surat.',
    heading: 'Shipping & Delivery Policy',
  },
  'return-replacement-policy': {
    path: '/return-replacement-policy',
    title: 'Return / Replacement Policy | Zeal Pharmacure',
    description:
      'Authorized trade return, transit damage reporting, and batch discrepancy resolution guidelines for Zeal Pharmacure buyers.',
    heading: 'Return / Replacement Policy',
  },
  pharmacovigilance: {
    path: '/pharmacovigilance',
    title: 'Pharmacovigilance & Safety Reporting | Zeal Pharmacure',
    description:
      'Report adverse drug reactions (ADR) or product quality concerns directly to Zeal Pharmacure pharmacy and safety oversight desk in Surat.',
    heading: 'Pharmacovigilance & Safety Reporting',
  },
};

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function extractProductImages(product, forSocial = false, maxCount = 5) {
  const candidates = [];
  if (product?.featuredImage) candidates.push(product.featuredImage);
  if (Array.isArray(product?.mediaGallery)) {
    for (const item of product.mediaGallery) {
      const url = typeof item === 'string' ? item : item?.url;
      if (url) candidates.push(url);
    }
  }
  if (Array.isArray(product?.images)) {
    for (const url of product.images) {
      if (url) candidates.push(url);
    }
  }

  const normalized = [];
  const seen = new Set();
  for (const raw of candidates) {
    const url = normalizeImageUrl(raw, forSocial);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    normalized.push(url);
    if (normalized.length >= maxCount) break;
  }
  return normalized.length > 0 ? normalized : [SITE_LOGO];
}

export function extractProductImageRaw(product) {
  const rawGallery =
    Array.isArray(product?.mediaGallery) && product.mediaGallery[0]
      ? typeof product.mediaGallery[0] === 'string'
        ? product.mediaGallery[0]
        : product.mediaGallery[0]?.url
      : '';
  return (
    product?.featuredImage ||
    rawGallery ||
    (Array.isArray(product?.images) && product.images[0]) ||
    ''
  );
}

export function normalizeImageUrl(rawImage, forSocial = false) {
  let imageUrl = SITE_LOGO;
  if (rawImage && typeof rawImage === 'string') {
    if (rawImage.startsWith('http://') || rawImage.startsWith('https://')) {
      imageUrl = rawImage;
    } else if (rawImage.startsWith('/')) {
      imageUrl = `${SITE_ORIGIN}${rawImage}`;
    } else {
      imageUrl = `https://res.cloudinary.com/dll2ppcmu/image/upload/${rawImage.replace(/^\/+/, '')}`;
    }
  }
  if (
    forSocial &&
    imageUrl.includes('res.cloudinary.com') &&
    imageUrl.includes('/image/upload/') &&
    !imageUrl.includes('/c_')
  ) {
    imageUrl = imageUrl.replace('/image/upload/', '/image/upload/c_limit,w_800,f_jpg,q_80/');
  }
  return imageUrl;
}

export async function fetchJson(url, timeoutMs = 4500, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (response.status === 404) return null;
      if (!response.ok) {
        if (attempt < retries) continue;
        return null;
      }
      return await response.json();
    } catch {
      if (attempt < retries) continue;
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

/**
 * Fetches all published products across pages cleanly (shared across og, sitemap & indexnow).
 */
export async function fetchAllPublicProducts(extraQuery = '', maxPages = 6, timeoutMs = 6000) {
  const allProducts = [];
  let page = 1;
  let totalPages = 1;
  const suffix = extraQuery ? `&${extraQuery.replace(/^&+/, '')}` : '';

  while (page <= totalPages && page <= maxPages) {
    const json = await fetchJson(
      `${API_BASE}/products?limit=250&page=${page}${suffix}`,
      timeoutMs
    );
    const data = json?.data || json;
    const batch = Array.isArray(data?.products)
      ? data.products
      : Array.isArray(json?.products)
        ? json.products
        : Array.isArray(json?.data)
          ? json.data
          : [];
    if (batch.length === 0) break;
    allProducts.push(...batch);
    totalPages = Number(data?.totalPages || 1);
    if (!data?.totalPages && batch.length < 250) break;
    page += 1;
  }

  return allProducts;
}

export async function fetchAllPublicJobs(timeoutMs = 5000) {
  const json = await fetchJson(`${API_BASE}/careers/jobs`, timeoutMs);
  const jobs = json?.data?.jobs || json?.jobs || (Array.isArray(json?.data) ? json.data : []);
  return Array.isArray(jobs) ? jobs : [];
}

export function isSocialPreviewBot(userAgent = '') {
  return /(WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|LinkedInBot|SkypeUriPreview|Slackbot)/i.test(
    userAgent
  );
}

export function resolveCategoryName(product) {
  if (product?.category && typeof product.category === 'object' && product.category.name) {
    return String(product.category.name);
  }
  if (product?.subCategoryName) return String(product.subCategoryName);
  if (product?.therapeuticClass) return String(product.therapeuticClass);
  if (product?.dosageForm) return `${product.dosageForm} Formulations`;
  return 'Pharmaceutical Formulations';
}

export function renderHeadHtml({
  title,
  description,
  keywords,
  canonicalUrl,
  ogType = 'website',
  imageUrl = SITE_LOGO,
  imageAlt = 'Zeal Pharmacure',
  redirectUrl = null,
  schemaGraph = null,
}) {
  return `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/x-icon" href="${SITE_ORIGIN}/favicon.ico">
  <link rel="icon" type="image/png" sizes="48x48" href="${SITE_ORIGIN}/favicon-48x48.png">
  <link rel="icon" type="image/png" sizes="96x96" href="${SITE_ORIGIN}/favicon-96x96.png">
  <link rel="icon" type="image/png" sizes="192x192" href="${SITE_ORIGIN}/favicon-192x192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="${SITE_ORIGIN}/apple-touch-icon.png">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}">` : ''}
  <meta property="og:type" content="${escapeHtml(ogType)}">
  <meta property="og:locale" content="en_IN">
  <meta property="og:site_name" content="Zeal Pharmacure">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:image" content="${escapeHtml(imageUrl)}">
  <meta property="og:image:alt" content="${escapeHtml(imageAlt)}">
  <meta name="twitter:card" content="${imageUrl === SITE_LOGO ? 'summary' : 'summary_large_image'}">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(imageUrl)}">
  ${
    schemaGraph
      ? `<script type="application/ld+json">${JSON.stringify(schemaGraph).replace(/</g, '\\u003c')}</script>`
      : ''
  }
  ${
    redirectUrl
      ? `<meta http-equiv="refresh" content="0;url=${escapeHtml(redirectUrl)}"><script>window.location.replace(${JSON.stringify(redirectUrl)});</script>`
      : ''
  }
</head>`;
}

export function buildProductSeoHtml(product, slug, relatedProducts = [], isSocialBot = false) {
  const safeSlug = product?.slug || slug || '';
  const canonicalUrl = safeSlug ? `${SITE_ORIGIN}/products/${safeSlug}` : `${SITE_ORIGIN}/products`;
  const name = product?.name || 'Zeal Pharmacure Formulations';
  const composition = product?.composition || product?.genericName || '';
  const dosage = product?.dosageForm || 'Pharmaceutical Formulation';
  const categoryName = resolveCategoryName(product);
  const packDisplay = resolvePackDisplayText(product);
  const mrpNum = product?.mrp && Number(product.mrp) > 0 ? Number(product.mrp) : 0;
  const mrpText = mrpNum ? `Rs. ${mrpNum.toLocaleString('en-IN')}` : 'On Trade Enquiry';

  const productImages = extractProductImages(product, isSocialBot, 5);
  const imageUrl = productImages[0];

  const {
    title: pageTitle,
    description: pageDesc,
    keywords,
    usesSummary,
    hinglishSummary,
  } = buildProductSeoMeta(product, categoryName);

  const availabilitySchema =
    product?.availabilityStatus === 'OUT_OF_STOCK'
      ? 'https://schema.org/OutOfStock'
      : product?.availabilityStatus === 'LIMITED_STOCK'
        ? 'https://schema.org/LimitedAvailability'
        : 'https://schema.org/InStock';

  const faqItems = [
    {
      question: `What is ${name} used for?`,
      answer: `${name} (${composition || 'pharmaceutical formulation'}) is indicated for ${usesSummary} under Zeal Pharmacure's ${categoryName} portfolio.`,
    },
    {
      question: `What is the composition of ${name}?`,
      answer: `${name} is formulated with ${composition || 'verified active pharmaceutical ingredients'} in ${dosage} form under Zeal Pharmacure's ${categoryName} portfolio.`,
    },
    {
      question: `What is the pack size and MRP of ${name}?`,
      answer: `${name} is supplied in ${packDisplay} packaging with an MRP of ${mrpText}. Wholesale stockist rates are shared upon authorized trade enquiry.`,
    },
    {
      question: `How can stockists order ${name} from Zeal Pharmacure?`,
      answer: `Licensed stockists, distributors, and institutional buyers can submit a wholesale enquiry on zealpharmacure.com or call +91 9909160190 (Surat, Gujarat).`,
    },
  ];

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        '@id': `${canonicalUrl}#product`,
        mainEntityOfPage: canonicalUrl,
        name,
        url: canonicalUrl,
        image: productImages,
        description: pageDesc,
        category: categoryName,
        sku: product?.productCode || safeSlug,
        brand: { '@type': 'Brand', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
        manufacturer: { '@type': 'Organization', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
        additionalProperty: [
          composition ? { '@type': 'PropertyValue', name: 'Composition', value: composition } : null,
          usesSummary ? { '@type': 'PropertyValue', name: 'Therapeutic Uses', value: usesSummary } : null,
          hinglishSummary
            ? { '@type': 'PropertyValue', name: 'Common Patient Search Terms', value: hinglishSummary }
            : null,
          { '@type': 'PropertyValue', name: 'Dosage Form', value: dosage },
          { '@type': 'PropertyValue', name: 'Pack Size', value: packDisplay },
          product?.storage ? { '@type': 'PropertyValue', name: 'Storage', value: product.storage } : null,
        ].filter(Boolean),
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'INR',
          price: mrpNum,
          priceValidUntil: '2027-12-31',
          itemCondition: 'https://schema.org/NewCondition',
          availability: availabilitySchema,
          seller: { '@type': 'Organization', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
        },
        ...(Number(product?.totalReviews) > 0 && Number(product?.averageRating) > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: Number(product.averageRating),
                reviewCount: Number(product.totalReviews),
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_ORIGIN}/products` },
          { '@type': 'ListItem', position: 3, name, item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqItems.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
  };

  if (isSocialBot) {
    return `<!DOCTYPE html><html lang="en">${renderHeadHtml({
      title: pageTitle,
      description: pageDesc,
      keywords,
      canonicalUrl,
      ogType: 'product',
      imageUrl,
      imageAlt: `${name} Packshot`,
      redirectUrl: canonicalUrl,
      schemaGraph,
    })}<body><p><a href="${escapeHtml(canonicalUrl)}">${escapeHtml(name)} - Zeal Pharmacure</a></p></body></html>`;
  }

  const indications = Array.isArray(product?.indicationTags) && product.indicationTags.length
    ? product.indicationTags.join(', ')
    : Array.isArray(product?.indications)
      ? product.indications.map((i) => (typeof i === 'string' ? i : i?.name)).filter(Boolean).join(', ')
      : '';

  const relatedLinksHtml = relatedProducts
    .filter((r) => r?.slug && r.slug !== safeSlug)
    .slice(0, 8)
    .map(
      (r) =>
        `<li><a href="${SITE_ORIGIN}/products/${escapeHtml(r.slug)}">${escapeHtml(r.name)}${
          r.composition ? ` — ${escapeHtml(r.composition)}` : ''
        }</a></li>`
    )
    .join('');

  const headHtml = renderHeadHtml({
    title: pageTitle,
    description: pageDesc,
    keywords,
    canonicalUrl,
    ogType: 'product',
    imageUrl,
    imageAlt: buildProductImageAltText(product, categoryName, 'packshot'),
    schemaGraph,
  });

  return `<!DOCTYPE html>
<html lang="en">
${headHtml}
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:0 auto;padding:24px;line-height:1.6;color:#0F172A;">
  <header>
    <nav aria-label="Primary Navigation">
      <a href="${SITE_ORIGIN}/">Home</a> |
      <a href="${SITE_ORIGIN}/products">Products</a> |
      <a href="${SITE_ORIGIN}/about">About Us</a> |
      <a href="${SITE_ORIGIN}/stockist-enquiry">Stockist Partnership</a> |
      <a href="${SITE_ORIGIN}/contact">Contact Us</a>
    </nav>
  </header>
  <main>
    <p>Home &gt; Formulations &gt; ${escapeHtml(categoryName)} &gt; ${escapeHtml(name)}</p>
    <h1>${escapeHtml(name)}</h1>
    <p><strong>Marketed by:</strong> Zeal Pharmacure, Surat, Gujarat, India (WHO-GMP Certified Manufacturing Partners | ISO 9001:2015 Quality Management)</p>
    <div>
      ${productImages
        .map(
          (img, idx) =>
            `<img src="${escapeHtml(img)}" alt="${escapeHtml(
              buildProductImageAltText(product, categoryName, idx > 0 ? `angle ${idx + 1}` : 'packshot')
            )}" title="${escapeHtml(`${name} — ${usesSummary}`)}" width="400" height="400" />`
        )
        .join('\n      ')}
    </div>
    <dl>
      <dt>Composition</dt><dd>${escapeHtml(composition || 'Verified pharmaceutical composition')}</dd>
      <dt>Therapeutic Uses</dt><dd>${escapeHtml(indications || usesSummary)}</dd>
      ${hinglishSummary ? `<dt>Common Search Terms</dt><dd>${escapeHtml(hinglishSummary)}</dd>` : ''}
      <dt>Therapeutic Category</dt><dd>${escapeHtml(categoryName)}</dd>
      <dt>Dosage Form</dt><dd>${escapeHtml(dosage)}</dd>
      <dt>Pack Size</dt><dd>${escapeHtml(packDisplay)}</dd>
      <dt>MRP</dt><dd>${escapeHtml(mrpText)}</dd>
      ${product?.storage ? `<dt>Storage</dt><dd>${escapeHtml(product.storage)}</dd>` : ''}
    </dl>
    ${product?.shortDescription ? `<section><h2>Overview</h2><p>${escapeHtml(product.shortDescription)}</p></section>` : ''}
    ${product?.description ? `<section><h2>Product Details</h2><p>${escapeHtml(product.description)}</p></section>` : ''}
    ${product?.howToUse ? `<section><h2>Directions &amp; Usage</h2><p>${escapeHtml(product.howToUse)}</p></section>` : ''}
    ${product?.precautions ? `<section><h2>Precautions &amp; Warnings</h2><p>${escapeHtml(product.precautions)}</p></section>` : ''}
    <section>
      <h2>Frequently Asked Questions</h2>
      ${faqItems
        .map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`)
        .join('')}
    </section>
    <section>
      <h2>Wholesale &amp; Stockist Enquiries</h2>
      <p>Call: +91 9909160190 | Email: zealpharmacure@gmail.com | Address: 7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam, Surat - 395010, Gujarat, India.</p>
      <p><a href="${SITE_ORIGIN}/stockist-enquiry">Apply for Authorized Stockist / Distributor</a></p>
    </section>
    ${
      relatedLinksHtml
        ? `<section><h2>Related Formulations</h2><ul>${relatedLinksHtml}</ul></section>`
        : ''
    }
  </main>
</body>
</html>`;
}

function buildCatalogShellHtml({
  title,
  description,
  keywords,
  canonicalUrl,
  heading,
  listName,
  products = [],
  showAllCards = false,
  extraSchema = [],
  extraBodyHtml = '',
}) {
  const validProducts = products.filter((p) => p?.slug && p?.name);
  const featuredList = [...validProducts]
    .sort((a, b) => {
      const aImg = a?.featuredImage ? 2 : 0;
      const bImg = b?.featuredImage ? 2 : 0;
      const aStock = a?.availabilityStatus !== 'OUT_OF_STOCK' ? 1 : 0;
      const bStock = b?.availabilityStatus !== 'OUT_OF_STOCK' ? 1 : 0;
      return bImg + bStock - (aImg + aStock);
    })
    .slice(0, 16);

  const firstFeaturedImgRaw = featuredList.length > 0 ? extractProductImageRaw(featuredList[0]) : '';
  const primaryImage = firstFeaturedImgRaw ? normalizeImageUrl(firstFeaturedImgRaw, false) : SITE_LOGO;

  const siteNavItems = [
    { name: 'Pharmaceutical Products', url: `${SITE_ORIGIN}/products` },
    { name: 'Become a Stockist', url: `${SITE_ORIGIN}/stockist-enquiry` },
    { name: 'Gujarat Wholesale Stockists', url: `${SITE_ORIGIN}/stockist/gujarat` },
    { name: 'Fever & Cold Formulations', url: `${SITE_ORIGIN}/medicines/fever-and-cold` },
    { name: 'About Zeal Pharmacure', url: `${SITE_ORIGIN}/about` },
    { name: 'Careers', url: `${SITE_ORIGIN}/career` },
    { name: 'Contact Us', url: `${SITE_ORIGIN}/contact` },
  ];

  const organizationNode = {
    '@type': ['Organization', 'MedicalOrganization', 'LocalBusiness'],
    '@id': `${SITE_ORIGIN}/#organization`,
    name: 'Zeal Pharmacure',
    legalName: 'Zeal Pharmacure',
    alternateName: ['Zeal Pharma', 'Zeal Pharmacure Surat', 'Zeal Pharma Gujarat'],
    url: SITE_ORIGIN,
    logo: SITE_LOGO,
    image: SITE_LOGO,
    telephone: '+91-9909160190',
    email: 'zealpharmacure@gmail.com',
    priceRange: 'INR',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam',
      addressLocality: 'Surat',
      addressRegion: 'Gujarat',
      postalCode: '395010',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 21.1702,
      longitude: 72.8311,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+91-9909160190',
      contactType: 'sales',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi', 'Gujarati'],
    },
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    url: `${SITE_ORIGIN}/`,
    name: 'Zeal Pharmacure',
    publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_ORIGIN}/products?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const graphNodes = [organizationNode, websiteNode, ...extraSchema];
  if (featuredList.length > 0) {
    graphNodes.push({
      '@type': 'ItemList',
      name: listName,
      url: canonicalUrl,
      numberOfItems: featuredList.length,
      itemListElement: featuredList.map((p, idx) => {
        const pUrl = `${SITE_ORIGIN}/products/${p.slug}`;
        const pImg = normalizeImageUrl(extractProductImageRaw(p), false);
        const { usesSummary } = resolveProductIndicationMeta(p, resolveCategoryName(p));
        const pDesc = [
          p.name,
          p.composition ? `Composition: ${p.composition}` : '',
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
            image: pImg,
            description: pDesc,
            brand: { '@type': 'Brand', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
            offers: {
              '@type': 'Offer',
              url: pUrl,
              priceCurrency: 'INR',
              price: p.mrp && Number(p.mrp) > 0 ? Number(p.mrp) : 0,
              priceValidUntil: '2027-12-31',
              itemCondition: 'https://schema.org/NewCondition',
              availability:
                p.availabilityStatus === 'OUT_OF_STOCK'
                  ? 'https://schema.org/OutOfStock'
                  : 'https://schema.org/InStock',
              seller: { '@type': 'Organization', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
            },
          },
        };
      }),
    });
  }
  if (graphNodes.length > 0) {
    graphNodes.push({
      '@type': 'ItemList',
      itemListElement: siteNavItems.map((nav, idx) => ({
        '@type': 'SiteNavigationElement',
        position: idx + 1,
        name: nav.name,
        url: nav.url,
      })),
    });
  }

  const schemaGraph = graphNodes.length > 0 ? { '@context': 'https://schema.org', '@graph': graphNodes } : null;

  const headHtml = renderHeadHtml({
    title,
    description,
    keywords,
    canonicalUrl,
    ogType: 'website',
    imageUrl: primaryImage,
    imageAlt: heading || 'Zeal Pharmacure',
    schemaGraph,
  });

  const catalogListForCards = showAllCards ? validProducts : featuredList;
  const featuredCardsHtml = catalogListForCards
    .map((p) => {
      const pUrl = `${SITE_ORIGIN}/products/${escapeHtml(p.slug)}`;
      const pImg = normalizeImageUrl(extractProductImageRaw(p), false);
      const catLabel = resolveCategoryName(p);
      const { usesSummary } = resolveProductIndicationMeta(p, catLabel);
      return `<article>
        <a href="${pUrl}">
          <img src="${escapeHtml(pImg)}" alt="${escapeHtml(buildProductImageAltText(p, catLabel))}" width="320" height="320" loading="lazy" />
          <h3>${escapeHtml(p.name)}</h3>
        </a>
        ${p.composition ? `<p>Composition: ${escapeHtml(p.composition)}</p>` : ''}
        ${usesSummary ? `<p>Uses: ${escapeHtml(usesSummary)}</p>` : ''}
        ${p.mrp ? `<p>MRP: Rs. ${Number(p.mrp).toLocaleString('en-IN')}</p>` : ''}
      </article>`;
    })
    .join('');

  const productListHtml = validProducts
    .map((p) => {
      const { primaryUse } = resolveProductIndicationMeta(p, resolveCategoryName(p));
      return `<li><a href="${SITE_ORIGIN}/products/${escapeHtml(p.slug)}">${escapeHtml(p.name)}</a>${
        p.composition ? ` — ${escapeHtml(p.composition)}` : ''
      }${primaryUse ? ` (${escapeHtml(primaryUse)})` : ''}${
        p.mrp ? ` — MRP: Rs. ${Number(p.mrp).toLocaleString('en-IN')}` : ''
      }</li>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
${headHtml}
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:1000px;margin:0 auto;padding:24px;line-height:1.6;color:#0F172A;">
  <header>
    <nav aria-label="Primary Navigation">
      <a href="${SITE_ORIGIN}/">Home</a> |
      <a href="${SITE_ORIGIN}/about">About Us</a> |
      <a href="${SITE_ORIGIN}/products">Products</a> |
      <a href="${SITE_ORIGIN}/career">Careers</a> |
      <a href="${SITE_ORIGIN}/contact">Contact Us</a> |
      <a href="${SITE_ORIGIN}/stockist-enquiry">Stockist Partnership</a>
    </nav>
  </header>
  <main>
    <h1>${escapeHtml(heading)}</h1>
    <p>${escapeHtml(description)}</p>
    <p>Zeal Pharmacure operates from Surat, Gujarat, India (7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam, Surat - 395010), marketing branded pharmaceutical formulations manufactured through WHO-GMP certified third-party manufacturing partners under ISO 9001:2015 quality management.</p>
    ${extraBodyHtml}
    ${
      featuredCardsHtml
        ? `<section><h2>Featured Formulations</h2>${featuredCardsHtml}</section>`
        : ''
    }
    ${
      productListHtml
        ? `<section><h2>Pharmaceutical Product Portfolio (${validProducts.length}+ Formulations)</h2><ul>${productListHtml}</ul></section>`
        : ''
    }
  </main>
  <footer>
    <nav aria-label="Legal & Compliance">
      <a href="${SITE_ORIGIN}/terms-and-conditions">Terms &amp; Conditions</a> |
      <a href="${SITE_ORIGIN}/privacy-policy">Privacy Policy</a> |
      <a href="${SITE_ORIGIN}/disclaimer">Disclaimer</a> |
      <a href="${SITE_ORIGIN}/shipping-delivery-policy">Shipping &amp; Delivery Policy</a> |
      <a href="${SITE_ORIGIN}/return-replacement-policy">Return / Replacement Policy</a> |
      <a href="${SITE_ORIGIN}/pharmacovigilance">Pharmacovigilance</a>
    </nav>
  </footer>
</body>
</html>`;
}

export function buildCategoryBotHtml(categorySlug, categoryObj, products = []) {
  const fallbackName = String(categorySlug || 'Pharmaceutical Formulations')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const catName = categoryObj?.name || fallbackName;
  const canonicalUrl = `${SITE_ORIGIN}/products/category/${categorySlug}`;
  const description =
    (typeof categoryObj?.description === 'string' && categoryObj.description.trim()) ||
    `Explore ${catName} branded pharmaceutical formulations from Zeal Pharmacure, Surat — available for authorized stockists, chemists, and wholesale buyers across India.`;

  return buildCatalogShellHtml({
    title: `${catName} Formulations | Official Brand Catalog — Zeal Pharmacure`,
    description,
    keywords: `${catName}, ${catName} Wholesale Supplier Gujarat, ${catName} Distributor India, Zeal Pharmacure, Zeal Pharma Surat`,
    canonicalUrl,
    heading: `${catName} — Pharmaceutical Formulations`,
    listName: `${catName} Formulations — Zeal Pharmacure`,
    products,
    showAllCards: true,
    extraSchema: [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_ORIGIN}/products` },
          { '@type': 'ListItem', position: 3, name: catName, item: canonicalUrl },
        ],
      },
    ],
  });
}

export function buildStaticOrCatalogBotHtml(routeKey, products = []) {
  const meta = STATIC_ROUTES[routeKey] || STATIC_ROUTES.home;
  const canonicalUrl = meta.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${meta.path}`;
  const extraSchema =
    routeKey === 'stockist-enquiry'
      ? [
          {
            '@type': 'Service',
            name: 'Authorized Pharmaceutical Stockist & Wholesale Supply',
            provider: { '@type': 'Organization', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
            areaServed: ['Gujarat', 'Maharashtra', 'Rajasthan', 'Madhya Pradesh', 'Uttar Pradesh', 'Karnataka', 'India'],
            serviceType: 'Pharmaceutical Wholesale Distribution & Stockist Partnership',
          },
        ]
      : [];
  const extraBodyHtml =
    routeKey === 'stockist-enquiry' || routeKey === 'home' || routeKey === 'products'
      ? `<section><h2>Pan-India Wholesale &amp; Therapy Hubs</h2><p>Central dispatch from Surat serving authorized stockists across Gujarat, Maharashtra, Rajasthan, Madhya Pradesh, and Pan-India.</p><nav aria-label="State and Therapy Directories">${SEO_LANDING_PAGES.map((entry) => `<a href="${SITE_ORIGIN}${entry.routePath}">${escapeHtml(entry.badge)}</a>`).join(' | ')}</nav><nav aria-label="Pharma Guides"><a href="${SITE_ORIGIN}/guides">Pharma Guides Hub</a> | ${PHARMA_GUIDES.map((g) => `<a href="${SITE_ORIGIN}${g.routePath}">${escapeHtml(g.h1)}</a>`).join(' | ')}</nav></section>`
      : '';

  return buildCatalogShellHtml({
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    canonicalUrl,
    heading: meta.heading,
    listName:
      routeKey === 'products'
        ? 'Zeal Pharmacure Pharmaceutical Product Portfolio'
        : 'Featured Formulations by Zeal Pharmacure',
    products,
    showAllCards: routeKey === 'products',
    extraSchema,
    extraBodyHtml,
  });
}

export function buildSeoLandingBotHtml(landing, allProducts = []) {
  const matchedProducts = filterProductsForLanding(allProducts, landing);
  const canonicalUrl = `${SITE_ORIGIN}${landing.routePath}`;
  const siblingLinksHtml = SEO_LANDING_PAGES.filter((entry) => entry.slug !== landing.slug)
    .map((entry) => `<a href="${SITE_ORIGIN}${entry.routePath}">${escapeHtml(entry.badge)}</a>`)
    .join(' | ');

  const faqSchema =
    Array.isArray(landing.faqs) && landing.faqs.length > 0
      ? {
          '@type': 'FAQPage',
          mainEntity: landing.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        }
      : null;

  const extraSchema = [
    ...(faqSchema ? [faqSchema] : []),
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: landing.badge, item: canonicalUrl },
      ],
    },
  ];

  const faqHtml =
    Array.isArray(landing.faqs) && landing.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${landing.faqs
          .map((faq) => `<div><h3>${escapeHtml(faq.q)}</h3><p>${escapeHtml(faq.a)}</p></div>`)
          .join('')}</section>`
      : '';

  const extraBodyHtml = `<section><p>${escapeHtml(landing.intro)}</p><ul>${landing.highlights
    .map((h) => `<li>${escapeHtml(h)}</li>`)
    .join('')}</ul>${
    landing.cities?.length ? `<p>Key Dispatch Cities: ${escapeHtml(landing.cities.join(', '))}</p>` : ''
  }</section>${faqHtml}<nav aria-label="Related Regions and Therapies">${siblingLinksHtml}</nav>`;

  return buildCatalogShellHtml({
    title: landing.title,
    description: landing.description,
    keywords: landing.keywords,
    canonicalUrl,
    heading: landing.h1,
    listName: `${landing.badge} — Zeal Pharmacure`,
    products: matchedProducts,
    showAllCards: true,
    extraSchema,
    extraBodyHtml,
  });
}

export function buildJobPostingBotHtml(job, jobSlug) {
  const safeSlug = job?.slug || jobSlug || '';
  const canonicalUrl = safeSlug ? `${SITE_ORIGIN}/career/${safeSlug}` : `${SITE_ORIGIN}/career`;
  const titleText = job?.title || 'Pharmaceutical Career Opportunity';
  const department = job?.department || 'Pharmaceutical Operations';
  const locationText = job?.location || 'Surat, Gujarat, India';
  const description =
    (typeof job?.shortDescription === 'string' && job.shortDescription.trim()) ||
    (typeof job?.description === 'string' && job.description.replace(/<[^>]+>/g, ' ').trim().slice(0, 260)) ||
    `Apply for ${titleText} (${department}) at Zeal Pharmacure in ${locationText}.`;

  const postedDate = job?.createdAt
    ? new Date(job.createdAt).toISOString().split('T')[0]
    : '2026-12-28';

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'JobPosting',
        title: titleText,
        description,
        datePosted: postedDate,
        employmentType: job?.jobType || 'FULL_TIME',
        hiringOrganization: {
          '@type': 'Organization',
          name: 'Zeal Pharmacure',
          sameAs: SITE_ORIGIN,
          logo: SITE_LOGO,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            streetAddress: '7015-A, 7th Floor, BTM, Near Sitanagar Chowk, Punagam',
            addressLocality: 'Surat',
            addressRegion: 'Gujarat',
            postalCode: '395010',
            addressCountry: 'IN',
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Careers', item: `${SITE_ORIGIN}/career` },
          { '@type': 'ListItem', position: 3, name: titleText, item: canonicalUrl },
        ],
      },
    ],
  };

  const headHtml = renderHeadHtml({
    title: `${titleText} Job in ${locationText} | Careers — Zeal Pharmacure`,
    description,
    keywords: `${titleText}, Pharma Jobs Surat, ${department} Vacancy, Zeal Pharmacure Careers`,
    canonicalUrl,
    ogType: 'website',
    imageUrl: SITE_LOGO,
    imageAlt: `${titleText} — Zeal Pharmacure`,
    schemaGraph,
  });

  return `<!DOCTYPE html>
<html lang="en">
${headHtml}
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:900px;margin:0 auto;padding:24px;line-height:1.6;color:#0F172A;">
  <header>
    <nav aria-label="Primary Navigation">
      <a href="${SITE_ORIGIN}/">Home</a> |
      <a href="${SITE_ORIGIN}/career">All Careers</a> |
      <a href="${SITE_ORIGIN}/products">Products</a> |
      <a href="${SITE_ORIGIN}/contact">Contact Us</a>
    </nav>
  </header>
  <main>
    <h1>${escapeHtml(titleText)} — Zeal Pharmacure</h1>
    <p><strong>Department:</strong> ${escapeHtml(department)} | <strong>Location:</strong> ${escapeHtml(locationText)}</p>
    <p>${escapeHtml(description)}</p>
    <p><a href="${escapeHtml(canonicalUrl)}">Apply Online at Zeal Pharmacure Careers</a></p>
  </main>
</body>
</html>`;
}

export function buildGuidesHubBotHtml() {
  const canonicalUrl = `${SITE_ORIGIN}/guides`;
  const schemaGraph = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Pharmaceutical Product & Stockist Distribution Guides | Zeal Pharmacure',
    url: canonicalUrl,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: PHARMA_GUIDES.map((g, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: g.h1,
        url: `${SITE_ORIGIN}${g.routePath}`,
      })),
    },
  };

  const headHtml = renderHeadHtml({
    title: 'Pharma Guides & Wholesale Stockist Insights | Zeal Pharmacure',
    description:
      'Explore official pharmaceutical formulation guides, Drug License checklists, FEFO quality practices, and wholesale distribution insights from Zeal Pharmacure, Surat.',
    keywords:
      'Zeal Pharmacure Guides, Zealcovit Tablet Guide, Acebroz AC Guide, Pharma Stockist Gujarat License Guide',
    canonicalUrl,
    ogType: 'website',
    imageUrl: SITE_LOGO,
    imageAlt: 'Zeal Pharmacure Pharma Guides Hub',
    schemaGraph,
  });

  const listHtml = PHARMA_GUIDES.map(
    (g) => `<article>
      <h2><a href="${SITE_ORIGIN}${g.routePath}">${escapeHtml(g.h1)}</a></h2>
      <p>${escapeHtml(g.description)}</p>
    </article>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
${headHtml}
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:0 auto;padding:24px;line-height:1.6;color:#0F172A;">
  <header>
    <nav aria-label="Primary Navigation">
      <a href="${SITE_ORIGIN}/">Home</a> |
      <a href="${SITE_ORIGIN}/products">Products</a> |
      <a href="${SITE_ORIGIN}/stockist-enquiry">Stockist Enquiry</a> |
      <a href="${SITE_ORIGIN}/guides">Pharma Guides</a>
    </nav>
  </header>
  <main>
    <h1>Pharmaceutical Formulation &amp; Stockist Guides — Zeal Pharmacure</h1>
    ${listHtml}
  </main>
</body>
</html>`;
}

export function buildGuideArticleBotHtml(guide) {
  const canonicalUrl = `${SITE_ORIGIN}${guide.routePath}`;
  const faqSchema =
    Array.isArray(guide.faqs) && guide.faqs.length > 0
      ? {
          '@type': 'FAQPage',
          mainEntity: guide.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.h1,
        description: guide.description,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        mainEntityOfPage: canonicalUrl,
        image: [SITE_LOGO],
        author: { '@type': 'Organization', name: 'Zeal Pharmacure', url: SITE_ORIGIN },
        publisher: {
          '@type': 'Organization',
          name: 'Zeal Pharmacure',
          logo: { '@type': 'ImageObject', url: SITE_LOGO },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Pharma Guides', item: `${SITE_ORIGIN}/guides` },
          { '@type': 'ListItem', position: 3, name: guide.badge, item: canonicalUrl },
        ],
      },
      ...(faqSchema ? [faqSchema] : []),
    ],
  };

  const headHtml = renderHeadHtml({
    title: `${guide.title} | Zeal Pharmacure`,
    description: guide.description,
    keywords: guide.keywords,
    canonicalUrl,
    ogType: 'article',
    imageUrl: SITE_LOGO,
    imageAlt: guide.h1,
    schemaGraph,
  });

  const sectionsHtml = guide.sections
    .map(
      (sec) => `<section>
      <h2>${escapeHtml(sec.heading)}</h2>
      ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
      ${
        Array.isArray(sec.bullets) && sec.bullets.length > 0
          ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
          : ''
      }
    </section>`
    )
    .join('\n');

  const relatedHtml = guide.relatedLinks
    .map((lnk) => `<a href="${SITE_ORIGIN}${lnk.to}">${escapeHtml(lnk.label)}</a>`)
    .join(' | ');

  const faqHtml =
    Array.isArray(guide.faqs) && guide.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${guide.faqs
          .map((f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`)
          .join('')}</section>`
      : '';

  return `<!DOCTYPE html>
<html lang="en">
${headHtml}
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:0 auto;padding:24px;line-height:1.6;color:#0F172A;">
  <header>
    <nav aria-label="Breadcrumb">
      <a href="${SITE_ORIGIN}/">Home</a> &gt;
      <a href="${SITE_ORIGIN}/guides">Pharma Guides</a> &gt;
      <span>${escapeHtml(guide.badge)}</span>
    </nav>
  </header>
  <main>
    <article>
      <h1>${escapeHtml(guide.h1)}</h1>
      <p>${escapeHtml(guide.intro)}</p>
      ${sectionsHtml}
      <nav aria-label="Related Products and Hubs">${relatedHtml}</nav>
      ${faqHtml}
    </article>
  </main>
</body>
</html>`;
}
