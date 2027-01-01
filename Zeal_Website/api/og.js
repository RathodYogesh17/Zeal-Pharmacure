import {
  API_BASE,
  buildCategoryBotHtml,
  buildGuideArticleBotHtml,
  buildGuidesHubBotHtml,
  buildJobPostingBotHtml,
  buildProductSeoHtml,
  buildSeoLandingBotHtml,
  buildStaticOrCatalogBotHtml,
  fetchAllPublicProducts,
  fetchJson,
  isSocialPreviewBot,
} from './_seoData.js';
import { findSeoLandingPage } from '../src/utils/seoLandingCatalog.js';
import { findPharmaGuide } from '../src/utils/pharmaGuidesCatalog.js';

const CACHE_PUBLIC_OK = 'public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400';
const CACHE_NO_STORE = 'no-store, max-age=0';

export default async function handler(req, res) {
  const { slug, route, category, landingKind, landingSlug, jobSlug, guidesHub, guideSlug } = req.query || {};
  const userAgent = String(req.headers?.['user-agent'] || '');
  const socialBot = isSocialPreviewBot(userAgent);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Vary', 'User-Agent');
  res.setHeader('Cache-Control', CACHE_NO_STORE);

  if (slug) {
    const encodedSlug = encodeURIComponent(String(slug));
    const [prodRes, relatedRes] = await Promise.all([
      fetchJson(`${API_BASE}/products/${encodedSlug}`),
      socialBot ? Promise.resolve(null) : fetchJson(`${API_BASE}/products/related/${encodedSlug}?limit=8`),
    ]);

    const product = prodRes?.data?.product || prodRes?.data || prodRes;
    const relatedList = Array.isArray(relatedRes?.data)
      ? relatedRes.data
      : Array.isArray(relatedRes?.data?.products)
        ? relatedRes.data.products
        : [];

    if (!product || !product.name) {
      res.setHeader('Cache-Control', CACHE_NO_STORE);
      res.status(404);
      return res.send(buildStaticOrCatalogBotHtml('products', []));
    }

    res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
    return res.status(200).send(buildProductSeoHtml(product, String(slug), relatedList, socialBot));
  }

  if (category) {
    const catSlug = String(category).trim().toLowerCase();
    const [catListRes, catProducts] = await Promise.all([
      fetchJson(`${API_BASE}/categories`),
      fetchAllPublicProducts(`category=${encodeURIComponent(catSlug)}`, 5, 5000),
    ]);
    const catList = catListRes?.data?.categories || (Array.isArray(catListRes?.data) ? catListRes.data : []);
    const matchedCat = Array.isArray(catList)
      ? catList.find((c) => String(c?.slug || '').toLowerCase() === catSlug)
      : null;
    if (catProducts.length > 0) res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
    return res.status(200).send(buildCategoryBotHtml(catSlug, matchedCat, catProducts));
  }

  if (landingKind && landingSlug) {
    const landing = findSeoLandingPage(landingKind, landingSlug);
    if (!landing) {
      res.setHeader('Cache-Control', CACHE_NO_STORE);
      res.status(404);
      return res.send(buildStaticOrCatalogBotHtml('products', []));
    }
    const allProducts = await fetchAllPublicProducts('', 6, 6000);
    if (allProducts.length > 0) res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
    return res.status(200).send(buildSeoLandingBotHtml(landing, allProducts));
  }

  if (guideSlug) {
    const guide = findPharmaGuide(guideSlug);
    if (!guide) {
      res.setHeader('Cache-Control', CACHE_NO_STORE);
      res.status(404);
      return res.send(buildGuidesHubBotHtml());
    }
    res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
    return res.status(200).send(buildGuideArticleBotHtml(guide));
  }

  if (guidesHub) {
    res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
    return res.status(200).send(buildGuidesHubBotHtml());
  }

  if (jobSlug) {
    const jobRes = await fetchJson(`${API_BASE}/careers/jobs/${encodeURIComponent(String(jobSlug))}`);
    const job = jobRes?.data || jobRes;
    if (!job || !job.title) {
      res.setHeader('Cache-Control', CACHE_NO_STORE);
      res.status(404);
      return res.send(buildStaticOrCatalogBotHtml('career', []));
    }
    res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
    return res.status(200).send(buildJobPostingBotHtml(job, String(jobSlug)));
  }

  const routeKey = String(route || 'home').replace(/^\/+/, '').toLowerCase() || 'home';
  let products = [];

  if (routeKey === 'home' || routeKey === 'products') {
    products = await fetchAllPublicProducts('', 6, 6000);
    if (products.length > 0) res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
  } else {
    res.setHeader('Cache-Control', CACHE_PUBLIC_OK);
  }

  return res.status(200).send(buildStaticOrCatalogBotHtml(routeKey, products));
}
