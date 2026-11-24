export default async function handler(req, res) {
  const { slug } = req.query;

  let product = null;
  const baseUrl = 'https://zeal-pharmacure-backend.vercel.app/api';

  if (slug) {
    try {
      const response = await fetch(`${baseUrl}/products/${encodeURIComponent(String(slug))}`, {
        headers: { Accept: 'application/json' },
      });
      if (response.ok) {
        const json = await response.json();
        product = json?.data?.product || json?.data || json;
      }
    } catch {
      // Fallback
    }
  }

  const siteOrigin = 'https://zealpharmacure.com';
  const name = product?.name || 'Zeal Pharmacure Formulations';
  const dosage = product?.dosageForm || 'Pharmaceutical Formulation';
  const generic = product?.genericName || product?.composition || 'WHO-GMP & ISO 9001:2015 Certified Medicine';
  const packaging = product?.packaging ? `Packaging: ${product.packaging}. ` : '';
  const mrp = product?.mrp ? `MRP: Rs. ${Number(product.mrp).toLocaleString('en-IN')}. ` : '';
  const rawImage = product?.featuredImage || (Array.isArray(product?.images) && product?.images[0]) || '';

  let imageUrl = 'https://res.cloudinary.com/dll2ppcmu/image/upload/v1791789054/zeal-pharma/logos/czdkyvkh1vtp3bgqd9il.png';
  if (rawImage) {
    if (typeof rawImage === 'string' && rawImage.startsWith('http')) {
      imageUrl = rawImage;
    } else if (typeof rawImage === 'string') {
      imageUrl = `https://res.cloudinary.com/dll2ppcmu/image/upload/${rawImage.replace(/^\/+/, '')}`;
    }
  }

  // Lightweight Cloudinary transformation for WhatsApp crawler (< 50KB JPG for instant card preview)
  if (imageUrl.includes('res.cloudinary.com') && imageUrl.includes('/image/upload/') && !imageUrl.includes('/c_')) {
    imageUrl = imageUrl.replace('/image/upload/', '/image/upload/c_limit,w_800,f_jpg,q_80/');
  }

  const pageUrl = slug ? `${siteOrigin}/products/${slug}` : siteOrigin;
  const pageTitle = `${name} (${dosage}) | Zeal Pharmacure Surat`;
  const pageDesc = `${generic}. ${packaging}${mrp}Exclusive PCD Pharma Stockist & Monopoly Distribution across India. Call: +91 9909160190.`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDesc)}">

  <!-- OpenGraph / WhatsApp / Facebook -->
  <meta property="og:type" content="product">
  <meta property="og:site_name" content="Zeal Pharmacure">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(pageDesc)}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:secure_url" content="${imageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(name)} Packshot">

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@zealpharmacure">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(pageDesc)}">
  <meta name="twitter:image" content="${imageUrl}">

  <!-- Canonical -->
  <link rel="canonical" href="${pageUrl}">

  <!-- Instant Browser Redirect for Human Visitors -->
  <meta http-equiv="refresh" content="0;url=${pageUrl}">
  <script>window.location.replace("${pageUrl}");</script>
</head>
<body style="font-family:sans-serif;padding:30px;text-align:center;">
  <h2>Redirecting to ${escapeHtml(name)}...</h2>
  <p><a href="${pageUrl}">Click here if not redirected automatically</a></p>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800');
  return res.status(200).send(html);
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
