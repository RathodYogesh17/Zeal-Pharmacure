import { API_BASE, fetchAllPublicJobs, fetchAllPublicProducts, fetchJson, SITE_ORIGIN, STATIC_ROUTES } from './_seoData.js';
import { SEO_LANDING_PAGES } from '../src/utils/seoLandingCatalog.js';
import { PHARMA_GUIDES } from '../src/utils/pharmaGuidesCatalog.js';

const INDEXNOW_KEY = 'zeal9f3c7a21e4b84d91a5e2c8f7b0d6a3e1';

/**
 * Submits all core static, landing, category, product, and active job URLs to IndexNow
 * (Bing, DuckDuckGo, Yandex, and AI search indexes powered by Bing).
 */
export default async function handler(_req, res) {
  const [catRes, products, jobs] = await Promise.all([
    fetchJson(`${API_BASE}/categories`, 5000),
    fetchAllPublicProducts('', 6, 7000),
    fetchAllPublicJobs(5000),
  ]);

  const categories =
    catRes?.data?.categories || (Array.isArray(catRes?.data) ? catRes.data : []);

  const urlSet = new Set();

  for (const route of Object.values(STATIC_ROUTES)) {
    urlSet.add(route.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route.path}`);
  }
  for (const landing of SEO_LANDING_PAGES) {
    urlSet.add(`${SITE_ORIGIN}${landing.routePath}`);
  }
  urlSet.add(`${SITE_ORIGIN}/guides`);
  for (const guide of PHARMA_GUIDES) {
    urlSet.add(`${SITE_ORIGIN}${guide.routePath}`);
  }
  if (Array.isArray(categories)) {
    for (const c of categories) {
      if (c?.slug) urlSet.add(`${SITE_ORIGIN}/products/category/${c.slug}`);
    }
  }
  if (Array.isArray(products)) {
    for (const p of products) {
      if (p?.slug) urlSet.add(`${SITE_ORIGIN}/products/${p.slug}`);
    }
  }
  if (Array.isArray(jobs)) {
    for (const j of jobs) {
      if (j?.slug) urlSet.add(`${SITE_ORIGIN}/career/${j.slug}`);
    }
  }

  const urlList = Array.from(urlSet).slice(0, 1000);
  const payload = {
    host: 'zealpharmacure.com',
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList,
  };

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    return res.status(200).json({
      ok: response.ok || response.status === 202,
      indexNowStatus: response.status,
      submittedCount: urlList.length,
      details: responseText || 'Accepted',
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      submittedCount: urlList.length,
      error: err?.message || 'IndexNow submission failed',
    });
  }
}
