/**
 * Shared bilingual (English + Hinglish / Indian WhatsApp language) therapeutic
 * indication, search tokenization, and SEO metadata resolver for all Zeal Pharmacure products.
 */

const INDICATION_RULES = [
  {
    pattern: /\bparacetamol\b|\bacetaminophen\b/i,
    primaryUse: 'Fever & Body Ache Relief',
    tags: ['Fever Relief', 'Antipyretic Medicine', 'Body Ache & Headache Relief'],
    hinglishTags: [
      'bukhar',
      'bukhaar',
      'bhukar',
      'taav',
      'tav',
      'jwar',
      'tap',
      'badan dard',
      'sar dard',
      'sir dard',
    ],
  },
  {
    pattern: /\b(aceclofenac|diclofenac|naproxen|etoricoxib|ibuprofen|chlorzoxazone|thiocolchicoside|serratiopeptidase)\b/i,
    primaryUse: 'Pain & Inflammation Relief',
    tags: ['Pain & Swelling Relief', 'Muscle & Joint Pain', 'Anti-inflammatory'],
    hinglishTags: [
      'dard',
      'jodo ka dard',
      'ghutne ka dard',
      'ghutne dard',
      'kamar dard',
      'sar dard',
      'sir dard',
      'badan dard',
      'sujan',
      'sojan',
      'moch',
      'mooch',
      'muscles pain',
      'joint pain',
      'knee pain',
      'back pain',
    ],
  },
  {
    pattern: /\b(phenylephrine|chlorpheniramine|cetirizine|levocetirizine|bilastine|montelukast|ambroxol|acebrophylline|guaiphenesin)\b/i,
    primaryUse: 'Cold, Cough & Allergy Relief',
    tags: ['Common Cold & Flu Relief', 'Allergy & Sinus Care', 'Nasal Congestion Relief'],
    hinglishTags: [
      'sardi',
      'sardi jukam',
      'jukam',
      'zukam',
      'jukham',
      'khansi',
      'khasi',
      'chhik',
      'chheenk',
      'naak band',
      'behti naak',
      'gala kharab',
      'allergy',
      'sinus',
      'flu',
    ],
  },
  {
    pattern: /\b(pantoprazole|rabeprazole|esomeprazole|omeprazole|domperidone|levosulpiride|itopride)\b/i,
    primaryUse: 'Acidity, Gas & GERD Relief',
    tags: ['Acidity & Heartburn Relief', 'Gas & Indigestion', 'GERD & Acid Reflux'],
    hinglishTags: [
      'gas',
      'acidity',
      'acid',
      'pet me gas',
      'pet me jalan',
      'seene me jalan',
      'khatti dakar',
      'dakar',
      'pait',
      'pet kharab',
      'pet dard',
      'hazma',
      'badhazmi',
      'ulti',
      'vomiting',
      'gastric',
    ],
  },
  {
    pattern: /\b(luliconazole|itraconazole|terbinafine|ketoconazole|clotrimazole)\b/i,
    primaryUse: 'Antifungal Skin Infection Care',
    tags: ['Antifungal Medicine', 'Ringworm & Itching Relief', 'Skin Infection Treatment'],
    hinglishTags: [
      'khujli',
      'khaj',
      'daad',
      'dad',
      'dinay',
      'chamdi',
      'skin infection',
      'fungal',
      'ringworm',
      'rash',
      'daane',
    ],
  },
  {
    pattern: /\b(zealmoist|aloe vera|oatmeal|glycerin|moisturizing)\b/i,
    primaryUse: 'Dry Skin & Moisturizer Care',
    tags: ['Moisturizing Lotion', 'Dry Skin Relief', 'Sensitive Skin Care'],
    hinglishTags: ['sukhi chamdi', 'dry skin', 'khushk skin', 'rukhapan', 'moisturizer'],
  },
  {
    pattern: /\b(piles|hemorrhoid|calcium dobesilate|lignocaine|hydrocortisone|troxerutin)\b/i,
    primaryUse: 'Piles & Fissure Relief',
    tags: ['Piles Care', 'Hemorrhoids & Fissure Relief'],
    hinglishTags: ['bawasir', 'bawaseer', 'piles', 'fissure', 'massa', 'masso'],
  },
  {
    pattern: /\b(foot cure|cracked heel|urea.*lactic|salicylic.*urea)\b/i,
    primaryUse: 'Cracked Heels & Foot Care',
    tags: ['Cracked Heel Cream', 'Foot Care & Softening'],
    hinglishTags: ['fati edi', 'edi', 'pair', 'ediyo', 'crack heel', 'cracked heels'],
  },
  {
    pattern: /\b(metformin|glimepiride|vildagliptin|sitagliptin|dapagliflozin|voglibose|teneligliptin|linagliptin|gliclazide|pioglitazone)\b/i,
    primaryUse: 'Diabetes & Blood Sugar Control',
    tags: ['Type 2 Diabetes Management', 'Blood Sugar Control', 'Antidiabetic Formulation'],
    hinglishTags: ['sugar', 'suger', 'madhumeh', 'diabetes', 'diabetic', 'meetha'],
  },
  {
    pattern: /\b(telmisartan|amlodipine|olmesartan|cilnidipine|metoprolol|ramipril|chlorthalidone|hydrochlorothiazide|torsemide)\b/i,
    primaryUse: 'Blood Pressure & Hypertension Care',
    tags: ['High Blood Pressure Control', 'Hypertension Care', 'Cardiac Wellness'],
    hinglishTags: ['bp', 'high bp', 'blood pressure', 'rakta chap'],
  },
  {
    pattern: /\b(rosuvastatin|atorvastatin|ticagrelor|clopidogrel|aspirin|trimetazidine|nitroglycerin)\b/i,
    primaryUse: 'Cholesterol & Cardiac Protection',
    tags: ['Cholesterol Management', 'Heart & Lipid Protection', 'Cardiovascular Care'],
    hinglishTags: ['cholesterol', 'cholestrol', 'heart', 'dil', 'seene me dard', 'chest pain'],
  },
  {
    pattern: /\b(cholecalciferol|vitamin d3|calcitriol|calcium|vitamin k2|glucosamine)\b/i,
    primaryUse: 'Bone Strength & Vitamin D3 Support',
    tags: ['Calcium & Vitamin D3 Supplement', 'Bone & Joint Strength'],
    hinglishTags: ['haddi', 'haddiyo', 'calcium', 'vitamin d', 'vitamin d3', 'ghutna', 'kamar'],
  },
  {
    pattern: /\b(pregabalin|gabapentin|methylcobalamin|mecobalamin|nortriptyline|citicoline|piracetam|levetiracetam)\b/i,
    primaryUse: 'Nerve Pain & Neuropathy Care',
    tags: ['Nerve Pain Relief', 'Neuropathy & Vitamin B12 Support', 'Neuro Care'],
    hinglishTags: [
      'naso ka dard',
      'nas',
      'naso',
      'jhunjhuni',
      'jhanjhanahat',
      'sunn',
      'chakkar',
      'mirgi',
      'migraine',
    ],
  },
  {
    pattern: /\b(ursodeoxycholic|silymarin|coenzyme q10|co-enzyme q10|l-carnitine)\b/i,
    primaryUse: 'Liver & Cellular Health Support',
    tags: ['Liver Care & Bile Support', 'Fatty Liver Wellness', 'Antioxidant Supplement'],
    hinglishTags: ['liver', 'jigar', 'piliya', 'jaundice', 'fatty liver'],
  },
  {
    pattern: /\b(ferrous|folic acid|multivitamin|b-complex|biotin|vitamin e|zinc|omega|lycopene)\b/i,
    primaryUse: 'Immunity, Nutrition & Energy Support',
    tags: ['Daily Immunity & Energy', 'Vitamin & Iron Deficiency', 'Nutritional Supplement'],
    hinglishTags: [
      'kamzori',
      'kamjori',
      'thakan',
      'takat',
      'taqat',
      'khoon ki kami',
      'khoon',
      'hb',
      'anemia',
      'immunity',
      'baal',
      'bal',
      'hair fall',
      'hair growth',
      'vitamin',
    ],
  },
  {
    pattern: /\b(tamsulosin|silodosin|dutasteride)\b/i,
    primaryUse: 'Prostate & Urinary Flow Care',
    tags: ['Prostate Health Management', 'Urinary Flow Support'],
    hinglishTags: ['peshab', 'pesab', 'urine', 'prostate', 'peshab me jalan'],
  },
  {
    pattern: /\bfebuxostat\b/i,
    primaryUse: 'Uric Acid & Gout Control',
    tags: ['Gout & Uric Acid Management'],
    hinglishTags: ['uric acid', 'gathiya', 'gout'],
  },
  {
    pattern: /\b(levothyroxine|thyroxine)\b/i,
    primaryUse: 'Thyroid Hormone Management',
    tags: ['Hypothyroidism Care', 'Thyroid Balance'],
    hinglishTags: ['thyroid', 'thayroid'],
  },
  {
    pattern: /\blinezolid\b/i,
    primaryUse: 'Bacterial Infection Treatment',
    tags: ['Antibacterial Treatment', 'Antibiotic Formulation'],
    hinglishTags: ['infection', 'antibiotic', 'zakhm', 'ghav'],
  },
  {
    pattern: /\bdeflazacort\b/i,
    primaryUse: 'Inflammation & Immune Relief',
    tags: ['Anti-inflammatory Care'],
    hinglishTags: ['sujan', 'allergy'],
  },
  {
    pattern: /\b(flupentixol|melitracen)\b/i,
    primaryUse: 'Stress & Mood Balance',
    tags: ['Mood & Anxiety Support'],
    hinglishTags: ['tension', 'stress', 'neend', 'ghabrahat'],
  },
];

const FILLER_STOP_WORDS = new Set([
  'ki',
  'ke',
  'ka',
  'ko',
  'me',
  'mein',
  'pe',
  'par',
  'se',
  'ne',
  'liye',
  'wala',
  'wali',
  'wale',
  'hai',
  'he',
  'ho',
  'aur',
  'or',
  'for',
  'the',
  'in',
  'and',
  'with',
  'of',
  'to',
  'a',
  'an',
  'dawa',
  'dawai',
  'dawaiya',
  'dawaiyan',
  'medicine',
  'medicines',
  'med',
  'best',
  'good',
  'accha',
  'achhi',
  'chahiye',
  'sahiye',
  'batao',
  'dikhao',
]);

const HINGLISH_DOSAGE_ALIASES = {
  goli: 'tablet',
  goliya: 'tablet',
  goliyaan: 'tablet',
  tab: 'tablet',
  tabs: 'tablet',
  cap: 'capsule',
  caps: 'capsule',
  malham: 'cream',
  marham: 'cream',
  lep: 'cream',
  tube: 'cream',
  pudiya: 'sachet',
  pine: 'syrup',
  sui: 'injection',
  inj: 'injection',
};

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
  const matchedHinglish = [];
  for (const rule of INDICATION_RULES) {
    if (rule.pattern.test(haystack)) {
      matchedPrimaries.push(rule.primaryUse);
      matchedTags.push(...rule.tags);
      if (Array.isArray(rule.hinglishTags)) {
        matchedHinglish.push(...rule.hinglishTags);
      }
    }
  }

  const keywordsList = dedupeStrings([
    ...explicitTags,
    ...matchedPrimaries,
    ...matchedTags,
    categoryName,
  ]);
  const hinglishTags = dedupeStrings(matchedHinglish);
  const allKeywords = dedupeStrings([...keywordsList, ...hinglishTags]);
  const primaryUse =
    matchedPrimaries[0] || explicitTags[0] || categoryName || 'Pharmaceutical Formulation';
  const summaryPool = dedupeStrings([
    ...explicitTags.slice(0, 2),
    ...matchedPrimaries,
    ...matchedTags,
  ]).slice(0, 4);
  const usesSummary = summaryPool.join(', ') || categoryName || 'Pharmaceutical Care';
  const hinglishSummary = hinglishTags.slice(0, 6).join(', ');

  return {
    primaryUse,
    usesSummary,
    keywordsList,
    hinglishTags,
    hinglishSummary,
    allKeywords,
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

  const { primaryUse, usesSummary, keywordsList, hinglishSummary, allKeywords } =
    resolveProductIndicationMeta(product, categoryName);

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
    ...allKeywords,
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
    hinglishSummary,
    allKeywords,
    packDisplay,
  };
}

function tokenizeBilingualQuery(rawQuery) {
  const cleaned = String(rawQuery || '')
    .toLowerCase()
    .replace(/[^a-z0-9.\s+-]/g, ' ')
    .trim();
  if (!cleaned) return [];

  const rawWords = cleaned.split(/\s+/).filter(Boolean);
  const meaningful = [];
  for (const w of rawWords) {
    if (FILLER_STOP_WORDS.has(w)) continue;
    const normalized = HINGLISH_DOSAGE_ALIASES[w] || w;
    meaningful.push(normalized);
  }
  return meaningful.length > 0 ? meaningful : rawWords;
}

/**
 * Scores a product match (0 = no match, higher = more relevant) across pure English
 * and Hinglish / WhatsApp-style queries (e.g., "bukhar ki dawai", "khujli ki cream", "fever").
 */
export function scoreProductSearchMatch(product, rawQuery, categoryName = '') {
  const q = typeof rawQuery === 'string' ? rawQuery.toLowerCase().trim() : '';
  if (!q) return 1;
  if (!product) return 0;

  const nameLower = String(product.name || '').toLowerCase();
  const compLower = String(product.composition || '').toLowerCase();
  const genericLower = String(product.genericName || '').toLowerCase();
  const dosageLower = String(product.dosageForm || '').toLowerCase();
  const catLower = String(categoryName || '').toLowerCase();

  // Direct fast-path exact/substring checks with priority weights
  if (nameLower === q) return 120;
  if (nameLower.startsWith(q)) return 100;
  if (nameLower.includes(q)) return 85;
  if (compLower.includes(q) || genericLower.includes(q)) return 70;

  const { allKeywords } = resolveProductIndicationMeta(product, categoryName);
  const fullHaystack = [
    nameLower,
    genericLower,
    compLower,
    dosageLower,
    String(product.subCategoryName || '').toLowerCase(),
    String(product.packaging || '').toLowerCase(),
    String(product.brandName || '').toLowerCase(),
    catLower,
    ...allKeywords.map((kw) => kw.toLowerCase()),
  ]
    .filter(Boolean)
    .join(' ');

  if (fullHaystack.includes(q)) return 60;

  // Tokenize WhatsApp / Hinglish multi-word queries ("bukhar ki dawai", "khujli ki cream")
  const tokens = tokenizeBilingualQuery(q);
  if (tokens.length === 0) return 0;

  let score = 0;
  for (const token of tokens) {
    if (!fullHaystack.includes(token)) {
      return 0;
    }
    if (nameLower.includes(token)) score += 30;
    else if (compLower.includes(token) || genericLower.includes(token)) score += 22;
    else if (dosageLower.includes(token)) score += 18;
    else score += 12;
  }

  return score;
}

export function matchesProductSearchQuery(product, rawQuery, categoryName = '') {
  return scoreProductSearchMatch(product, rawQuery, categoryName) > 0;
}
