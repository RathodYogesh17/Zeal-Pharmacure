import { matchesProductSearchQuery, scoreProductSearchMatch } from './productSeoRules.js';

/**
 * Shared SEO landing page definitions consumed by BOTH the React SPA (`SeoLandingPage.tsx`)
 * and Vercel serverless functions (`api/og.js`, `api/_seoData.js`, `api/sitemap.js`).
 */
export const SEO_LANDING_PAGES = [
  // ======================== REGIONAL STOCKIST HUBS ========================
  {
    kind: 'stockist',
    slug: 'gujarat',
    routePath: '/stockist/gujarat',
    badge: 'Gujarat Wholesale & Stockist Network',
    h1: 'Pharmaceutical Stockist & Wholesale Distributor in Gujarat — Zeal Pharmacure',
    title: 'Pharma Stockist & Wholesale Medicine Supplier in Gujarat | Zeal Pharmacure Surat',
    description:
      'Partner with Zeal Pharmacure, Surat as an authorized pharmaceutical stockist or wholesale distributor across Gujarat (Surat, Ahmedabad, Vadodara, Rajkot, Bharuch, Vapi, Mehsana).',
    keywords:
      'Pharma Stockist Gujarat, Pharmaceutical Wholesale Distributor Gujarat, Medicine Stockist Surat, Pharma Distributor Ahmedabad Vadodara Rajkot, Zeal Pharmacure Gujarat',
    intro:
      'Headquartered in Surat, Gujarat (BTM, Punagam), Zeal Pharmacure supplies 130+ WHO-GMP manufactured formulations with same-day billing and rapid transport connectivity across South, Central, and Saurashtra regions of Gujarat.',
    cities: ['Surat', 'Ahmedabad', 'Vadodara', 'Rajkot', 'Bharuch', 'Vapi', 'Navsari', 'Mehsana', 'Jamnagar'],
    highlights: [
      'Direct central depot billing & priority dispatch from Surat, Gujarat',
      'Competitive PTR/PTS wholesale margins across 130+ formulations',
      'WHO-GMP certified manufacturing partners & ISO 9001:2015 compliance',
      'Visual aid dossiers & promotional literature for territory growth',
    ],
    searchTerms: ['tab', 'cap', 'syp', 'cream'],
    faqs: [
      {
        q: 'How can I apply for a Zeal Pharmacure stockistship in Gujarat?',
        a: 'Licensed wholesale drug dealers (Form 20B & 21B) and retail medical agencies in Gujarat can submit an enquiry online or WhatsApp +91 9909160190 with GST and city details for rapid onboarding.',
      },
      {
        q: 'Which Gujarat cities are covered for direct dispatch from Surat?',
        a: 'We dispatch rapidly to Surat, Navsari, Vapi, Valsad, Bharuch, Ankleshwar, Vadodara, Ahmedabad, Gandhinagar, Anand, Rajkot, Jamnagar, Bhavnagar, Junagadh, and Mehsana.',
      },
      {
        q: 'Do you provide visual aids and doctor promotional support?',
        a: 'Yes, authorized Gujarat stockist partners receive structured digital visual aid monographs and wholesale scheme support across priority therapy segments.',
      },
    ],
  },
  {
    kind: 'stockist',
    slug: 'maharashtra',
    routePath: '/stockist/maharashtra',
    badge: 'Maharashtra Wholesale Distribution',
    h1: 'Pharmaceutical Stockist & Wholesale Supply in Maharashtra — Zeal Pharmacure',
    title: 'Pharma Stockist & Wholesale Medicine Distributor in Maharashtra | Zeal Pharmacure',
    description:
      'Authorized pharmaceutical stockist and wholesale distributor opportunities across Mumbai, Pune, Nashik, Thane, Nagpur, Aurangabad, and Kolhapur with Zeal Pharmacure.',
    keywords:
      'Pharma Stockist Maharashtra, Pharmaceutical Wholesale Distributor Mumbai Pune Nashik, Medicine Stockist Nagpur Kolhapur, Zeal Pharmacure Maharashtra',
    intro:
      'Located adjacent to Maharashtra in Surat, Gujarat, Zeal Pharmacure ensures fast corridor transport connectivity for pharmaceutical stockists, chemists, and wholesale distributors across Mumbai, Pune, Nashik, Vidarbha, and Marathwada.',
    cities: ['Mumbai', 'Pune', 'Thane', 'Nashik', 'Nagpur', 'Chhatrapati Sambhajinagar', 'Kolhapur', 'Solapur'],
    highlights: [
      'Direct western corridor logistics connectivity from Surat',
      'High-demand chronic, ortho, gastro, pediatric & dermal portfolio',
      'Attractive trade margins & transparent GST wholesale invoicing',
      'FEFO batch-controlled warehousing & secure tamper-evident packaging',
    ],
    searchTerms: ['tab', 'cap', 'syp'],
    faqs: [
      {
        q: 'What is the transit time from Zeal Pharmacure Surat to Maharashtra cities?',
        a: 'Mumbai, Thane, Palghar, Nashik, and Pune consignments are typically dispatched via overnight transport links, with Nagpur and interior districts served via established pharma parcel carriers.',
      },
      {
        q: 'What licenses are required to become a stockist in Maharashtra?',
        a: 'Active wholesale Drug License (Form 20B & 21B), GST registration, and trade identity documents are required for authorized stockist billing.',
      },
    ],
  },
  {
    kind: 'stockist',
    slug: 'rajasthan',
    routePath: '/stockist/rajasthan',
    badge: 'Rajasthan Stockist & Wholesale Hub',
    h1: 'Pharmaceutical Stockist & Wholesale Distributor in Rajasthan — Zeal Pharmacure',
    title: 'Pharma Stockist & Wholesale Medicine Supplier in Rajasthan | Zeal Pharmacure',
    description:
      'Connect with Zeal Pharmacure for authorized pharma stockist and wholesale formulation supply across Jaipur, Udaipur, Jodhpur, Kota, Ajmer, and Bikaner.',
    keywords:
      'Pharma Stockist Rajasthan, Wholesale Medicine Distributor Jaipur Udaipur Jodhpur Kota, Pharmaceutical Stockistship Rajasthan, Zeal Pharmacure',
    intro:
      'Zeal Pharmacure partners with established wholesale distributors and district stockists across Rajasthan—delivering reliable availability across acute fever, gastro, pain care, pediatric, and nutritional formulations.',
    cities: ['Jaipur', 'Udaipur', 'Jodhpur', 'Kota', 'Ajmer', 'Bikaner', 'Alwar', 'Bhilwara'],
    highlights: [
      'Dedicated territory focus for Udaipur, Mewar, Jaipur & Marwar regions',
      'Broad 130+ SKU basket reducing multi-vendor procurement overhead',
      'Reliable seasonal stock availability for fever, anti-infective & dermal demand',
      'Quick quotation response on WhatsApp with PTR/PTS trade slabs',
    ],
    searchTerms: ['tab', 'cap', 'cream'],
    faqs: [
      {
        q: 'How does wholesale billing work for Rajasthan stockists?',
        a: 'All inter-state dispatches to Rajasthan are billed cleanly with IGST invoicing from our Surat central depot via reputed western transport networks.',
      },
    ],
  },
  {
    kind: 'stockist',
    slug: 'madhya-pradesh',
    routePath: '/stockist/madhya-pradesh',
    badge: 'Madhya Pradesh Wholesale Network',
    h1: 'Pharmaceutical Stockist & Wholesale Supply in Madhya Pradesh — Zeal Pharmacure',
    title: 'Pharma Stockist & Wholesale Medicine Distributor Madhya Pradesh | Zeal Pharmacure',
    description:
      'Apply for authorized pharmaceutical stockist partnerships with Zeal Pharmacure across Indore, Bhopal, Jabalpur, Gwalior, Ujjain, and Sagar.',
    keywords:
      'Pharma Stockist Madhya Pradesh, Wholesale Medicine Supplier Indore Bhopal Ujjain Jabalpur, Zeal Pharmacure MP',
    intro:
      'Expanding across Malwa and Central India corridors, Zeal Pharmacure offers authorized wholesale stockist partnerships backed by WHO-GMP manufactured formulations, steady margins, and visual aid marketing assets.',
    cities: ['Indore', 'Bhopal', 'Ujjain', 'Jabalpur', 'Gwalior', 'Sagar', 'Ratlam'],
    highlights: [
      'Direct Indore & Bhopal corridor pharma logistics from Surat',
      'High-rotation tablets, syrups, pain relief & vitamin supplements',
      'Structured distributor slabs for district-level coverage',
      'Compliant FEFO storage & responsive order coordination desk',
    ],
    searchTerms: ['tab', 'syp', 'gel'],
    faqs: [
      {
        q: 'Can existing pharma distributors in Indore or Bhopal add Zeal Pharmacure divisions?',
        a: 'Yes, licensed wholesale agencies across MP can request district-level stockist availability and PTR/PTS scheme sheets directly through this page.',
      },
    ],
  },
  {
    kind: 'stockist',
    slug: 'india',
    routePath: '/stockist/india',
    badge: 'Pan-India Wholesale Distribution',
    h1: 'Pan-India Pharmaceutical Stockist & Wholesale Distribution — Zeal Pharmacure',
    title: 'Pan-India Pharma Stockist & Wholesale Medicine Distributor | Zeal Pharmacure',
    description:
      'Become an authorized pharmaceutical stockist with Zeal Pharmacure across UP, Karnataka, Bihar, Delhi NCR, Haryana, Telangana, Tamil Nadu, and all Indian states.',
    keywords:
      'Pan India Pharma Stockist, Pharmaceutical Wholesale Distributor India, Medicine Stockist UP Bihar Karnataka Delhi, Zeal Pharmacure',
    intro:
      'From Uttar Pradesh, Bihar, and Delhi NCR to Karnataka, Telangana, and Eastern India, Zeal Pharmacure works with dependable regional stockists seeking consistent WHO-GMP quality and transparent wholesale policies.',
    cities: ['Delhi NCR', 'Lucknow', 'Bengaluru', 'Patna', 'Hyderabad', 'Chandigarh', 'Bhubaneswar', 'Kolkata'],
    highlights: [
      'Pan-India logistics dispatch from central ISO 9001:2015 depot in Surat',
      '130+ multi-therapy formulations across tablets, capsules, syrups & topicals',
      'Clear stockist onboarding with GST & Drug License verification',
      'Dedicated digital product visual aids & trade scheme guidance',
    ],
    searchTerms: ['tab', 'cap'],
    faqs: [
      {
        q: 'Does Zeal Pharmacure supply outside Gujarat and Western India?',
        a: 'Yes. We actively supply licensed stockists and institutional buyers across North, South, East, and Central India via national courier and parcel transport partners.',
      },
    ],
  },

  // ======================== BILINGUAL THERAPY / SYMPTOM HUBS ========================
  {
    kind: 'therapy',
    slug: 'fever-and-cold',
    routePath: '/medicines/fever-and-cold',
    badge: 'Fever, Cold, Cough & Viral Care',
    h1: 'Fever, Cold, Cough & Throat Care Formulations — Zeal Pharmacure',
    title: 'Fever, Cold & Cough Medicines (Bukhar, Sardi, Khansi) | Zeal Pharmacure',
    description:
      'Explore fever, body ache, cold, runny nose, cough, and anti-allergic pharmaceutical formulations from Zeal Pharmacure — tablets and syrups for clinics, chemists, and wholesale stockists.',
    keywords:
      'Fever Medicine Tablet, Cold Cough Syrup, Anti-Allergic Tablet, Bukhar Ki Dawai, Sardi Jukam Khansi Tablet, Zeal Pharmacure Fever Cold Range',
    intro:
      'Comprehensive acute symptomatic and respiratory formulations trusted by healthcare practitioners and retail pharmacies for pyrexia (bukhar), allergic rhinitis (chhink / jukam), dry or wet cough (khansi), and seasonal flu relief.',
    highlights: [
      'Paracetamol, Aceclofenac, Bilastine & Montelukast combinations',
      'Pediatric & adult syrups, anti-allergic & cough relief range',
      'Popular acute season inventory for chemists & wholesale stockists',
    ],
    searchTerms: ['bukhar', 'fever', 'cold', 'cough', 'khansi', 'allergy', 'sardi'],
    faqs: [
      {
        q: 'Which formulations does Zeal Pharmacure offer for fever, cold, and allergy?',
        a: 'Our acute and respiratory portfolio includes anti-pyretic, analgesic, anti-allergic (Bilastine/Montelukast/Levocetirizine), and cough-cold formulations available in wholesale chemist packs.',
      },
      {
        q: 'Are fever and cold syrups also available for pediatric demand?',
        a: 'Yes, alongside adult tablets and capsules, liquid suspensions and syrups are part of our seasonal acute catalog.',
      },
    ],
  },
  {
    kind: 'therapy',
    slug: 'pain-and-orthopedics',
    routePath: '/medicines/pain-and-orthopedics',
    badge: 'Pain Relief, Joint Care & Ortho',
    h1: 'Pain Relief, Bone & Orthopedic Care Formulations — Zeal Pharmacure',
    title: 'Pain Relief, Joint Care & Calcium Medicines (Dard, Ghutno Ki Dawai) | Zeal Pharmacure',
    description:
      'Wholesale orthopedic, joint care, muscle relaxant, calcium Vitamin D3, and pain relief formulations by Zeal Pharmacure for stockists, pharmacies, and clinics.',
    keywords:
      'Pain Relief Tablet, Joint Care Medicine, Calcium Vitamin D3 Capsule, Muscle Relaxant Tablet, Dard Ki Dawai, Ghutno Kamar Dard Medicine, Zeal Pharmacure Ortho Range',
    intro:
      'Targeted musculoskeletal, analgesic, anti-inflammatory, and bone-mineral support formulations addressing joint stiffness (ghutno ka dard), backache (kamar dard), sprains, post-injury swelling (sujan), and calcium-D3 deficiency.',
    highlights: [
      'Aceclofenac + Paracetamol + Serratiopeptidase & muscle relaxant slabs',
      'Calcium Citrate, Calcitriol, Vitamin D3 60K capsules & sachets',
      'Topical fast-absorbing pain relief gels and sprays',
    ],
    searchTerms: ['dard', 'pain', 'joint', 'calcium', 'ortho', 'ghutno', 'sujan', 'muscle'],
    faqs: [
      {
        q: 'What orthopedic & pain management categories are included?',
        a: 'Our ortho line spans NSAID analgesic tablets, enzyme-assisted swelling relief, muscle relaxants, Calcium + D3 supplements, and topical pain gels.',
      },
    ],
  },
  {
    kind: 'therapy',
    slug: 'acidity-and-gastro',
    routePath: '/medicines/acidity-and-gastro',
    badge: 'Acidity, Gas & Digestive Care',
    h1: 'Acidity, Gas, GERD & Liver Care Formulations — Zeal Pharmacure',
    title: 'Acidity, Gas, Indigestion & Liver Medicines (Gas, Pet Dard, Kabz) | Zeal Pharmacure',
    description:
      'Explore Pantoprazole, Rabeprazole, antacid, digestive enzyme, probiotic, and liver care formulations from Zeal Pharmacure for wholesale pharmacy supply.',
    keywords:
      'Acidity Gas Capsule, Pantoprazole Domperidone SR, Digestive Enzyme Syrup, Gas Jalan Dawai, Pet Dard Kabz Medicine, Zeal Pharmacure Gastro Range',
    intro:
      'High-demand gastrointestinal formulations engineered for rapid relief from hyperacidity, heartburn (seene me jalan), bloating (gas), reflux (GERD), indigestion (badhajmi), and hepatic support.',
    highlights: [
      'PPI + Prokinetic SR capsules (Pantoprazole / Rabeprazole combinations)',
      'Digestive enzyme syrups, antacid suspensions & gut health sachets',
      'High daily prescription turnover segment for chemists & stockists',
    ],
    searchTerms: ['gas', 'acidity', 'gastro', 'pet', 'ulcer', 'liver', 'kabz', 'digestive'],
    faqs: [
      {
        q: 'Which gastro formulations have the highest wholesale rotation?',
        a: 'Daily-prescription PPI sustained-release capsules (such as Zepenta-40 & Zepenta-DSR variants), antacid liquids, and digestive enzyme syrups consistently anchor repeat chemist orders.',
      },
    ],
  },
  {
    kind: 'therapy',
    slug: 'skin-and-antifungal',
    routePath: '/medicines/skin-and-antifungal',
    badge: 'Dermatology & Antifungal Care',
    h1: 'Antifungal, Skin Care & Allergy Formulations — Zeal Pharmacure',
    title: 'Antifungal Creams, Ringworm & Skin Allergy Medicines (Khujli, Daad) | Zeal Pharmacure',
    description:
      'Wholesale dermatology formulations including Luliconazole cream, Itraconazole capsules, Ketoconazole, and anti-allergic tablets from Zeal Pharmacure.',
    keywords:
      'Antifungal Cream Wholesale, Luliconazole Cream, Itraconazole 200 Capsule, Khujli Daad Ki Cream, Skin Allergy Dawai, Zeal Pharmacure Derma',
    intro:
      'Clinically formulated dermatology creams, lotions, soaps, and oral antifungals targeting fungal infections (daad / khaj), itching (khujli), eczema flares, and recurrent skin allergies.',
    highlights: [
      'Luliconazole 1% Cream, Itraconazole 200mg Capsules & topical combinations',
      'Dusting powders, medicated washes & oral antihistamine support',
      'Strong summer & monsoon retail pharmacy demand nationwide',
    ],
    searchTerms: ['khujli', 'daad', 'skin', 'fungal', 'antifungal', 'cream', 'chamdi'],
    faqs: [
      {
        q: 'Are both oral and topical antifungal treatments available for stockists?',
        a: 'Yes, we supply complementary oral Itraconazole/anti-allergic capsules alongside Luliconazole and combination dermatology creams.',
      },
    ],
  },
  {
    kind: 'therapy',
    slug: 'diabetes-care',
    routePath: '/medicines/diabetes-care',
    badge: 'Chronic Diabetes & Metabolic Care',
    h1: 'Diabetes & Glycemic Management Formulations — Zeal Pharmacure',
    title: 'Diabetes & Blood Sugar Control Medicines (Sugar Ki Dawai) | Zeal Pharmacure',
    description:
      'Explore oral hypoglycemic tablets and metabolic support formulations from Zeal Pharmacure for chronic pharmacy supply and authorized wholesale stockists.',
    keywords:
      'Diabetes Medicine Tablet, Blood Sugar Control Formulation, Metformin Glimepiride Vildagliptin, Sugar Ki Dawai, Zeal Pharmacure Diabetic Care',
    intro:
      'Dependable chronic therapy formulations supporting glycemic regulation (madhumeh / sugar control), neuropathy protection, and daily metabolic care with consistent batch-to-batch potency.',
    highlights: [
      'Oral anti-diabetic tablet combinations & diabetic neuropathy nutrition',
      'Long-term monthly repeat refills creating stable chemist loyalty',
      'Clean blister alu-alu stability packaging for warm climates',
    ],
    searchTerms: ['diabetes', 'sugar', 'madhumeh', 'metformin', 'glimepiride', 'diabetic'],
    faqs: [
      {
        q: 'Why is chronic diabetic supply valuable for wholesale stockists?',
        a: 'Chronic therapy formulations generate predictable monthly prescription renewals across retail pharmacies, boosting consistent order frequency.',
      },
    ],
  },
  {
    kind: 'therapy',
    slug: 'cardiac-and-bp',
    routePath: '/medicines/cardiac-and-bp',
    badge: 'Cardiac & Hypertension Care',
    h1: 'Cardiac, Blood Pressure & Cholesterol Formulations — Zeal Pharmacure',
    title: 'Blood Pressure & Cardiac Care Medicines (BP, Dil Ki Dawai) | Zeal Pharmacure',
    description:
      'Wholesale Telmisartan, Rosuvastatin, lipid, and hypertension care formulations by Zeal Pharmacure for stockists and healthcare distributors.',
    keywords:
      'Blood Pressure Tablet, Telmisartan 40 Tablet, Cardiac Medicine Wholesale, BP Ki Dawai, Dil Ki Dawai, Zeal Pharmacure Cardiac',
    intro:
      'Cardiovascular and hypertension management formulations crafted in WHO-GMP certified facilities to support blood pressure control, lipid balance, and long-term cardiac wellness.',
    highlights: [
      'Telmisartan, Amlodipine, Rosuvastatin & anti-hypertensive combinations',
      'Precision blister packs engineered for moisture protection',
      'Consistent institutional & chronic retail pharmacy demand',
    ],
    searchTerms: ['cardiac', 'bp', 'blood pressure', 'telmisartan', 'heart', 'dil', 'rosuvastatin'],
    faqs: [
      {
        q: 'What cardiac and BP molecules are included in Zeal Pharmacure catalog?',
        a: 'Our cardiovascular line includes widely prescribed Telmisartan-based antihypertensives (such as Teltaz-40) and lipid/cardiac support formulations.',
      },
    ],
  },
];

export function findSeoLandingPage(kind, slug) {
  const cleanKind = String(kind || '').trim().toLowerCase();
  const cleanSlug = String(slug || '').trim().toLowerCase();
  return SEO_LANDING_PAGES.find(
    (entry) => entry.kind === cleanKind && entry.slug === cleanSlug
  ) || null;
}

/**
 * Filter & relevance-rank products for any landing page using the unified
 * bilingual English + Hinglish scoring rules from `productSeoRules.js`,
 * always prioritizing in-stock formulations with packshot images at the top.
 */
export function filterProductsForLanding(products = [], landing) {
  if (!Array.isArray(products) || products.length === 0) return [];
  const sortMediaFirst = (list) =>
    [...list].sort((a, b) => {
      const aWeight = (a?.featuredImage ? 20 : 0) + (a?.availabilityStatus !== 'OUT_OF_STOCK' ? 10 : 0);
      const bWeight = (b?.featuredImage ? 20 : 0) + (b?.availabilityStatus !== 'OUT_OF_STOCK' ? 10 : 0);
      return bWeight - aWeight;
    });

  if (!landing || !Array.isArray(landing.searchTerms) || landing.searchTerms.length === 0) {
    return sortMediaFirst(products).slice(0, 24);
  }

  // Regional stockist pages display popular & pictured portfolio picks first
  if (landing.kind === 'stockist') {
    const curated = products.filter((p) => p?.isBestSeller || p?.isFeatured || p?.isPopular);
    const base = curated.length >= 8 ? curated : products;
    return sortMediaFirst(base).slice(0, 16);
  }

  const scored = [];
  for (const prod of products) {
    let bestScore = 0;
    for (const term of landing.searchTerms) {
      if (matchesProductSearchQuery(prod, term)) {
        const s = scoreProductSearchMatch(prod, term);
        if (s > bestScore) bestScore = s;
      }
    }
    if (bestScore > 0) {
      const mediaBonus = (prod?.featuredImage ? 15 : 0) + (prod?.availabilityStatus !== 'OUT_OF_STOCK' ? 10 : 0);
      scored.push({ prod, score: bestScore + mediaBonus });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const matched = scored.map((entry) => entry.prod);
  return matched.length > 0 ? matched.slice(0, 24) : sortMediaFirst(products).slice(0, 12);
}
