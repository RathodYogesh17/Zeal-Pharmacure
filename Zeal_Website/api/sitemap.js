import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  API_BASE,
  STATIC_ROUTES,
  escapeHtml,
  extractProductImages,
  fetchAllPublicJobs,
  fetchAllPublicProducts,
  fetchJson,
  resolveCategoryName,
  SITE_ORIGIN,
} from './_seoData.js';
import { resolveProductIndicationMeta } from '../src/utils/productSeoRules.js';
import { SEO_LANDING_PAGES } from '../src/utils/seoLandingCatalog.js';
import { PHARMA_GUIDES } from '../src/utils/pharmaGuidesCatalog.js';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SEO_BASELINE_DATE = '2026-12-31';

function resolveLatestLastmod(rawDate, today) {
  const baseline = SEO_BASELINE_DATE > today ? today : SEO_BASELINE_DATE;
  if (!rawDate) return today;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return today;
  const isoDate = parsed.toISOString().split('T')[0];
  return isoDate > baseline ? isoDate : baseline;
}

function loadFallbackProductLocs() {
  try {
    const candidates = [
      path.join(CURRENT_DIR, '_fallbackSitemap.xml'),
      path.resolve(process.cwd(), 'api', '_fallbackSitemap.xml'),
    ];
    const fallbackPath = candidates.find((p) => fs.existsSync(p));
    if (!fallbackPath) return [];
    const raw = fs.readFileSync(fallbackPath, 'utf8');
    const matches = [...raw.matchAll(/<loc>(https:\/\/zealpharmacure\.com\/products\/[^<]+)<\/loc>/g)];
    return matches.map((m) => m[1]);
  } catch {
    return [];
  }
}

export default async function handler(_req, res) {
  const today = new Date().toISOString().split('T')[0];

  const [allCategoriesRes, allProducts, allJobs] = await Promise.all([
    fetchJson(`${API_BASE}/categories`, 5000),
    fetchAllPublicProducts('', 6, 7000),
    fetchAllPublicJobs(5000),
  ]);
  const liveCategories = allCategoriesRes?.data?.categories || (Array.isArray(allCategoriesRes?.data) ? allCategoriesRes.data : []);

  const staticEntries = Object.values(STATIC_ROUTES).map((route) => {
    const loc = route.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route.path}`;
    const priority =
      route.path === '/'
        ? '1.0'
        : route.path === '/products' || route.path === '/stockist-enquiry'
          ? '0.9'
          : '0.7';
    const changefreq = route.path === '/' || route.path === '/products' ? 'daily' : 'weekly';
    return `  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  });

  const landingEntries = SEO_LANDING_PAGES.map((landing) => {
    const loc = `${SITE_ORIGIN}${landing.routePath}`;
    return `  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${landing.kind === 'stockist' ? '0.88' : '0.86'}</priority>
  </url>`;
  });

  const guideEntries = [
    `  <url>
    <loc>${SITE_ORIGIN}/guides</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`,
    ...PHARMA_GUIDES.map((guide) => `  <url>
    <loc>${escapeHtml(`${SITE_ORIGIN}${guide.routePath}`)}</loc>
    <lastmod>${guide.updatedAt || today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.84</priority>
  </url>`),
  ];

  const seenUrls = new Set();
  const productEntries = [];

  for (const prod of allProducts) {
    const slug = prod?.slug;
    if (!slug) continue;
    const loc = `${SITE_ORIGIN}/products/${slug}`;
    if (seenUrls.has(loc)) continue;
    seenUrls.add(loc);
    const rawDate = prod.updatedAt || prod.createdAt;
    const lastmod = resolveLatestLastmod(rawDate, today);
    const prodImages = extractProductImages(prod, false, 5).filter((u) => !u.endsWith('/favicon-192x192.png'));
    const { primaryUse, usesSummary, hinglishSummary } = resolveProductIndicationMeta(prod, resolveCategoryName(prod));
    const captionDetail = [usesSummary, hinglishSummary ? `Also searched: ${hinglishSummary}` : '']
      .filter(Boolean)
      .join(' | ');
    const imageTag = prodImages
      .map(
        (imgLoc, imgIdx) =>
          `\n    <image:image>\n      <image:loc>${escapeHtml(imgLoc)}</image:loc>\n      <image:title>${escapeHtml(
            `${prod.name || 'Pharmaceutical Formulation'} (${primaryUse})${imgIdx > 0 ? ` — Angle ${imgIdx + 1}` : ''} | Zeal Pharmacure`
          )}</image:title>\n      <image:caption>${escapeHtml(
            `${prod.name || 'Pharmaceutical Formulation'}${prod.composition ? ` (${prod.composition})` : ''} — ${captionDetail} — Official Packshot by Zeal Pharmacure, Surat`
          )}</image:caption>\n    </image:image>`
      )
      .join('');

    productEntries.push(`  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>${imageTag}
  </url>`);
  }

  // Graceful fallback to bundled static product URLs if live API is cold-starting/unreachable
  const usedFallbackProducts = productEntries.length === 0;
  if (usedFallbackProducts) {
    for (const loc of loadFallbackProductLocs()) {
      if (seenUrls.has(loc)) continue;
      seenUrls.add(loc);
      productEntries.push(`  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>`);
    }
  }

  const categoryEntries = [];
  const seenCatUrls = new Set();
  if (Array.isArray(liveCategories)) {
    for (const cat of liveCategories) {
      if (!cat?.slug) continue;
      const loc = `${SITE_ORIGIN}/products/category/${cat.slug}`;
      if (seenCatUrls.has(loc)) continue;
      seenCatUrls.add(loc);
      categoryEntries.push(`  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.88</priority>
  </url>`);
    }
  }

  const jobEntries = [];
  const seenJobUrls = new Set();
  if (Array.isArray(allJobs)) {
    for (const job of allJobs) {
      if (!job?.slug) continue;
      const loc = `${SITE_ORIGIN}/career/${job.slug}`;
      if (seenJobUrls.has(loc)) continue;
      seenJobUrls.add(loc);
      jobEntries.push(`  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${resolveLatestLastmod(job.updatedAt || job.createdAt, today)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[...staticEntries, ...landingEntries, ...guideEntries, ...categoryEntries, ...productEntries, ...jobEntries].join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    usedFallbackProducts
      ? 'no-store, max-age=0'
      : 'public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400'
  );
  return res.status(200).send(xml);
}
