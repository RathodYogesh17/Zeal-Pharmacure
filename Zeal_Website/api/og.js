import {
  API_BASE,
  buildCategoryBotHtml,
  buildProductSeoHtml,
  buildSeoLandingBotHtml,
  buildStaticOrCatalogBotHtml,
  fetchJson,
  isSocialPreviewBot,
} from './_seoData.js';
import { findSeoLandingPage } from '../src/utils/seoLandingCatalog.js';

export default async function handler(req, res) {
  const { slug, route, category, landingKind, landingSlug } = req.query || {};
  const userAgent = String(req.headers?.['user-agent'] || '');
  const socialBot = isSocialPreviewBot(userAgent);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Vary', 'User-Agent');
  res.setHeader('Cache-Control', 'public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400');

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
      res.status(404);
      return res.send(buildStaticOrCatalogBotHtml('products', []));
    }

    return res.status(200).send(buildProductSeoHtml(product, String(slug), relatedList, socialBot));
  }

  if (category) {
    const catSlug = String(category).trim().toLowerCase();
    const [catListRes, prodListRes] = await Promise.all([
      fetchJson(`${API_BASE}/categories`),
      fetchJson(`${API_BASE}/products?category=${encodeURIComponent(catSlug)}&limit=250&page=1`),
    ]);
    const catList = catListRes?.data?.categories || (Array.isArray(catListRes?.data) ? catListRes.data : []);
    const matchedCat = Array.isArray(catList)
      ? catList.find((c) => String(c?.slug || '').toLowerCase() === catSlug)
      : null;
    const catProducts =
      prodListRes?.data?.products ||
      prodListRes?.products ||
      (Array.isArray(prodListRes?.data) ? prodListRes.data : []);
    return res.status(200).send(buildCategoryBotHtml(catSlug, matchedCat, catProducts));
  }

  if (landingKind && landingSlug) {
    const landing = findSeoLandingPage(landingKind, landingSlug);
    if (!landing) {
      res.status(404);
      return res.send(buildStaticOrCatalogBotHtml('products', []));
    }
    const listRes = await fetchJson(`${API_BASE}/products?limit=250&page=1`);
    const allProducts =
      listRes?.data?.products ||
      listRes?.products ||
      (Array.isArray(listRes?.data) ? listRes.data : []);
    return res.status(200).send(buildSeoLandingBotHtml(landing, allProducts));
  }

  const routeKey = String(route || 'home').replace(/^\/+/, '').toLowerCase() || 'home';
  let products = [];

  if (routeKey === 'home' || routeKey === 'products') {
    const listRes = await fetchJson(`${API_BASE}/products?limit=250&page=1`);
    products =
      listRes?.data?.products ||
      listRes?.products ||
      (Array.isArray(listRes?.data) ? listRes.data : []);
  }

  return res.status(200).send(buildStaticOrCatalogBotHtml(routeKey, products));
}
