/**
 * Shared therapeutic indication & SEO metadata resolver for all Zeal Pharmacure products.
 * Kept dependency-free ES module so both client React SEO hooks and Vercel serverless
 * bots/sitemaps share a single source of truth.
 */

const INDICATION_RULES = [
  {
    pattern: /\bparacetamol\b|\bacetaminophen\b/i,
    primaryUse: 'Fever & Body Ache Relief',
    tags: ['Fever Relief', 'Antipyretic Medicine', 'Body Ache & Headache Relief'],
  },
  {
    pattern: /\b(aceclofenac|diclofenac|naproxen|etoricoxib|ibuprofen|chlorzoxazone|thiocolchicoside|serratiopeptidase)\b/i,
    primaryUse: 'Pain & Inflammation Relief',
    tags: ['Pain & Swelling Relief', 'Muscle & Joint Pain', 'Anti-inflammatory'],
  },
  {
    pattern: /\b(phenylephrine|chlorpheniramine|cetirizine|levocetirizine|bilastine|montelukast|ambroxol|acebrophylline|guaiphenesin)\b/i,
    primaryUse: 'Cold, Cough & Allergy Relief',
    tags: ['Common Cold & Flu Relief', 'Allergy & Sinus Care', 'Nasal Congestion Relief'],
  },
  {
    pattern: /\b(pantoprazole|rabeprazole|esomeprazole|omeprazole|domperidone|levosulpiride|itopride)\b/i,
    primaryUse: 'Acidity, Gas & GERD Relief',
    tags: ['Acidity & Heartburn Relief', 'Gas & Indigestion', 'GERD & Acid Reflux'],
  },
  {
    pattern: /\b(luliconazole|itraconazole|terbinafine|ketoconazole|clotrimazole)\b/i,
    primaryUse: 'Antifungal Skin Infection Care',
    tags: ['Antifungal Medicine', 'Ringworm & Itching Relief', 'Skin Infection Treatment'],
  },
  {
    pattern: /\b(metformin|glimepiride|vildagliptin|sitagliptin|dapagliflozin|voglibose|teneligliptin|linagliptin|gliclazide|pioglitazone)\b/i,
    primaryUse: 'Diabetes & Blood Sugar Control',
    tags: ['Type 2 Diabetes Management', 'Blood Sugar Control', 'Antidiabetic Formulation'],
  },
  {
    pattern: /\b(telmisartan|amlodipine|olmesartan|cilnidipine|metoprolol|ramipril|chlorthalidone|hydrochlorothiazide|torsemide)\b/i,
    primaryUse: 'Blood Pressure & Hypertension Care',
    tags: ['High Blood Pressure Control', 'Hypertension Care', 'Cardiac Wellness'],
  },
  {
    pattern: /\b(rosuvastatin|atorvastatin|ticagrelor|clopidogrel|aspirin|trimetazidine|nitroglycerin)\b/i,
    primaryUse: 'Cholesterol & Cardiac Protection',
    tags: ['Cholesterol Management', 'Heart & Lipid Protection', 'Cardiovascular Care'],
  },
  {
    pattern: /\b(cholecalciferol|vitamin d3|calcitriol|calcium|vitamin k2|glucosamine)\b/i,
    primaryUse: 'Bone Strength & Vitamin D3 Support',
    tags: ['Calcium & Vitamin D3 Supplement', 'Bone & Joint Strength'],
  },
  {
    pattern: /\b(pregabalin|gabapentin|methylcobalamin|mecobalamin|nortriptyline|citicoline|piracetam|levetiracetam)\b/i,
    primaryUse: 'Nerve Pain & Neuropathy Care',
    tags: ['Nerve Pain Relief', 'Neuropathy & Vitamin B12 Support', 'Neuro Care'],
  },
  {
    pattern: /\b(ursodeoxycholic|silymarin|coenzyme q10|co-enzyme q10|l-carnitine)\b/i,
    primaryUse: 'Liver & Cellular Health Support',
    tags: ['Liver Care & Bile Support', 'Fatty Liver Wellness', 'Antioxidant Supplement'],
  },
  {
    pattern: /\b(ferrous|folic acid|multivitamin|b-complex|biotin|vitamin e|zinc|omega|lycopene)\b/i,
    primaryUse: 'Immunity, Nutrition & Energy Support',
    tags: ['Daily Immunity & Energy', 'Vitamin & Iron Deficiency', 'Nutritional Supplement'],
  },
  {
    pattern: /\b(tamsulosin|silodosin|dutasteride)\b/i,
    primaryUse: 'Prostate & Urinary Flow Care',
    tags: ['Prostate Health Management', 'Urinary Flow Support'],
  },
  {
    pattern: /\bfebuxostat\b/i,
    primaryUse: 'Uric Acid & Gout Control',
    tags: ['Gout & Uric Acid Management'],
  },
  {
    pattern: /\b(levothyroxine|thyroxine)\b/i,
    primaryUse: 'Thyroid Hormone Management',
    tags: ['Hypothyroidism Care', 'Thyroid Balance'],
  },
  {
    pattern: /\blinezolid\b/i,
    primaryUse: 'Bacterial Infection Treatment',
    tags: ['Antibacterial Treatment', 'Antibiotic Formulation'],
  },
  {
    pattern: /\bdeflazacort\b/i,
    primaryUse: 'Inflammation & Immune Relief',
    tags: ['Anti-inflammatory Care'],
  },
  {
    pattern: /\b(flupentixol|melitracen)\b/i,
    primaryUse: 'Stress & Mood Balance',
    tags: ['Mood & Anxiety Support'],
  },
];

function dedupeStrings(items) {
  const seen = new Set();
  const out = [];
  for (const raw of items) {
    if (!raw || typeof raw !== 'string') continue;
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

export function resolvePackDisplayText(product) {
  if (product?.packaging && String(product.packaging).trim()) {
    return String(product.packaging).trim();
  }
  if (product?.packSize?.value && product?.packSize?.unit) {
    return `${product.packSize.value} ${product.packSize.unit}`;
  }
  if (product?.packSize?.unit) {
    return String(product.packSize.unit);
  }
  return 'Standard Pharmaceutical Pack';
}

export function resolveProductIndicationMeta(product, categoryName = '') {
  const explicitTags = [];
  if (Array.isArray(product?.indicationTags)) {
    explicitTags.push(...product.indicationTags);
  }
  if (Array.isArray(product?.indications)) {
    for (const entry of product.indications) {
      if (typeof entry === 'string') explicitTags.push(entry);
      else if (entry?.name) explicitTags.push(entry.name);
    }
  }
  if (product?.therapeuticClass) explicitTags.push(product.therapeuticClass);
  if (product?.subCategoryName) explicitTags.push(product.subCategoryName);

  const haystack = [
    product?.name,
    product?.genericName,
    product?.composition,
    product?.shortDescription,
    categoryName,
    ...explicitTags,
  ]
    .filter(Boolean)
    .join(' ');

  const matchedPrimaries = [];
  const matchedTags = [];
  for (const rule of INDICATION_RULES) {
    if (rule.pattern.test(haystack)) {
      matchedPrimaries.push(rule.primaryUse);
      matchedTags.push(...rule.tags);
    }
  }

  const allTags = dedupeStrings([...explicitTags, ...matchedPrimaries, ...matchedTags, categoryName]);
  const primaryUse = matchedPrimaries[0] || explicitTags[0] || categoryName || 'Pharmaceutical Formulation';
  const summaryPool = dedupeStrings([...explicitTags.slice(0, 2), ...matchedPrimaries, ...matchedTags]).slice(0, 4);
  const usesSummary = summaryPool.join(', ') || categoryName || 'Pharmaceutical Care';

  return {
    primaryUse,
    usesSummary,
    keywordsList: allTags,
  };
}

export function buildProductImageAltText(product, categoryName = '', suffix = '') {
  const name = product?.name || 'Zeal Pharmacure Formulation';
  const composition = product?.composition || product?.genericName || '';
  const { primaryUse } = resolveProductIndicationMeta(product, categoryName);
  const parts = [
    name,
    composition ? `(${composition})` : '',
    primaryUse ? `— ${primaryUse}` : '',
    'by Zeal Pharmacure',
    suffix ? `(${suffix})` : '',
  ].filter(Boolean);
  return parts.join(' ');
}

export function buildProductSeoMeta(product, categoryName = '') {
  const name = product?.name || 'Zeal Pharmacure Formulation';
  const composition = product?.composition || product?.genericName || '';
  const dosage = product?.dosageForm || 'Pharmaceutical Formulation';
  const packDisplay = resolvePackDisplayText(product);
  const mrpNum = product?.mrp && Number(product.mrp) > 0 ? Number(product.mrp) : 0;
  const mrpText = mrpNum ? `Rs. ${mrpNum.toLocaleString('en-IN')}` : '';

  const { primaryUse, usesSummary, keywordsList } = resolveProductIndicationMeta(product, categoryName);

  const compSnippet = composition ? composition.slice(0, 40) : '';
  const titleDetail = compSnippet
    ? primaryUse && !compSnippet.toLowerCase().includes(primaryUse.toLowerCase())
      ? `${compSnippet} | ${primaryUse}`
      : compSnippet
    : primaryUse;
  const title = `${name}${titleDetail ? ` (${titleDetail})` : ''} | Zeal Pharmacure`;

  const customShortDesc =
    typeof product?.shortDescription === 'string' ? product.shortDescription.trim() : '';

  const description = (
    customShortDesc ||
    [
      `${name}${composition ? ` (${composition})` : ''}`,
      usesSummary ? `Uses: ${usesSummary}.` : '',
      categoryName ? `Category: ${categoryName}.` : '',
      `Pack: ${packDisplay}.`,
      mrpText ? `MRP: ${mrpText}.` : '',
      'Official brand by Zeal Pharmacure, Surat — wholesale & stockist supply.',
    ]
      .filter(Boolean)
      .join(' ')
  ).slice(0, 300);

  const keywords = dedupeStrings([
    name,
    product?.brandName,
    product?.genericName,
    composition,
    dosage,
    categoryName,
    ...keywordsList,
    `${name} uses`,
    `${name} composition`,
    'Zeal Pharmacure',
    'Zeal Pharmacure Surat',
    'Wholesale Pharmaceutical India',
  ]).join(', ');

  return {
    title,
    description,
    keywords,
    primaryUse,
    usesSummary,
    keywordsList,
    packDisplay,
  };
}

/**
 * Matches a product against a user search query across brand name, composition/salts,
 * dosage form, packaging, category, and resolved therapeutic indications (e.g. fever, acidity).
 */
export function matchesProductSearchQuery(product, rawQuery, categoryName = '') {
  const q = typeof rawQuery === 'string' ? rawQuery.toLowerCase().trim() : '';
  if (!q) return true;
  if (!product) return false;

  const directFields = [
    product.name,
    product.genericName,
    product.composition,
    product.dosageForm,
    product.subCategoryName,
    product.packaging,
    product.brandName,
    categoryName,
  ];
  for (const field of directFields) {
    if (field && String(field).toLowerCase().includes(q)) return true;
  }

  const { keywordsList } = resolveProductIndicationMeta(product, categoryName);
  return keywordsList.some((kw) => kw.toLowerCase().includes(q));
}
