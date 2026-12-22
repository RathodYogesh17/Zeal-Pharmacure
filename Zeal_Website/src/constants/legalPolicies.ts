export type PolicyKey =
  | 'terms'
  | 'privacy'
  | 'disclaimer'
  | 'shipping'
  | 'returns'
  | 'pharmacovigilance';

export interface PolicySection {
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface PolicyNotice {
  tone: 'purple' | 'green' | 'amber' | 'red';
  title: string;
  description: string;
  showDirectContacts?: boolean;
}

export interface LegalPolicyConfig {
  key: PolicyKey;
  path: string;
  title: string;
  shortLabel: string;
  badge: string;
  subtitle: string;
  effectiveLabel: string;
  appliesTo: string;
  highlights: string[];
  sections: PolicySection[];
  notice: PolicyNotice;
}

export const LEGAL_POLICIES: LegalPolicyConfig[] = [
  {
    key: 'terms',
    path: '/terms-and-conditions',
    title: 'Terms & Conditions',
    shortLabel: 'Terms & Conditions',
    badge: 'TRADE & WEBSITE GOVERNANCE',
    subtitle:
      'Governing terms for accessing the Zeal Pharmacure website, submitting stockist or wholesale enquiries, and conducting authorized business distribution.',
    effectiveLabel: 'Current Commercial Terms',
    appliesTo: 'Website Visitors, Stockists & Trade Buyers',
    highlights: [
      'Marketing & wholesale distribution from Surat, Gujarat',
      'Third-party WHO-GMP certified manufacturing partnerships',
      'Stockist appointments require written agreement & valid licences',
    ],
    sections: [
      {
        title: 'Company Scope & Business Model',
        paragraphs: [
          'This website is operated by Zeal Pharmacure, a pharmaceutical marketing and wholesale distribution company based in Surat, Gujarat, India. Our branded pharmaceutical formulations and health products are manufactured through quality-focused third-party manufacturing partners operating under applicable quality standards.',
          'By accessing this website, submitting an enquiry, or initiating commercial discussions with Zeal Pharmacure, you agree to comply with these Terms & Conditions and all applicable Indian laws and pharmaceutical regulations.',
        ],
      },
      {
        title: 'Stockist & Distributor Partnerships',
        paragraphs: [
          'Enquiries submitted for authorized stockist or distributor partnerships are evaluated on a case-by-case basis by our Business Development team.',
        ],
        bullets: [
          'Territory allocation, distribution scope, or exclusivity (where applicable) is strictly subject to formal company approval and a signed written agreement.',
          'Submitting an online enquiry or holding preliminary discussions does not automatically constitute a confirmed stockist appointment or territorial right.',
          'Applicants must hold valid, current statutory registrations applicable to their business type, including Wholesale Drug Licence, GSTIN, and FSSAI registration where relevant.',
        ],
      },
      {
        title: 'Wholesale Orders, Pricing & Promotional Support',
        paragraphs: [
          'Product catalog listings on this website display verified Maximum Retail Price (MRP) and pack details for business reference only. Applicable wholesale trade rates, order quantities, payment terms, and dispatch schedules are shared directly upon order confirmation.',
          'Promotional materials, visual aids, and marketing support depend on product availability and the agreed commercial arrangement.',
        ],
      },
      {
        title: 'Intellectual Property & Permissible Use',
        paragraphs: [
          'All brand names, product packaging designs, visual aids, graphics, logos, and text displayed on this website belong to Zeal Pharmacure or its authorized licensors. Unauthorized copying, misrepresentation of brand association, or automated scraping of catalog content is prohibited.',
        ],
      },
      {
        title: 'Governing Law & Jurisdiction',
        paragraphs: [
          'These Terms & Conditions and any commercial disputes arising out of website use or wholesale distribution transactions with Zeal Pharmacure shall be governed by the laws of India, with exclusive jurisdiction vested in the competent courts at Surat, Gujarat.',
        ],
      },
    ],
    notice: {
      tone: 'purple',
      title: 'Important Partnership & Order Verification',
      description:
        'Always verify official quotations, stockist authorizations, and payment instructions directly with our Surat corporate office before releasing any commercial payment.',
      showDirectContacts: true,
    },
  },
  {
    key: 'privacy',
    path: '/privacy-policy',
    title: 'Privacy Policy',
    shortLabel: 'Privacy Policy',
    badge: 'DATA PROTECTION & PRIVACY',
    subtitle:
      'How Zeal Pharmacure collects, uses, safeguards, and handles business, enquiry, and applicant data submitted through our digital platforms.',
    effectiveLabel: 'IT Act 2000 & DPDP Compliant',
    appliesTo: 'Trade Buyers, Website Users & Job Applicants',
    highlights: [
      'Zero selling or renting of customer or partner data',
      'Collected strictly for enquiries, verification & careers',
      'Right to inspect, update, or request record deletion',
    ],
    sections: [
      {
        title: 'Information We Collect',
        paragraphs: [
          'In accordance with the Information Technology Act, 2000 and the Digital Personal Data Protection (DPDP) Act, Zeal Pharmacure collects only the information voluntarily submitted by you to serve legitimate business and recruitment requests:',
        ],
        bullets: [
          'Business & Stockist Enquiries: Full name, phone number, email address, firm/pharmacy name, city, state, target territory, GST or Drug Licence details, and enquiry notes.',
          'Product & Bulk Orders: Required formulation names, quantities, institutional buyer details, and communication preferences.',
          'Career Applications: Candidate contact details, city/location, educational qualification, experience, and uploaded resume/CV files.',
          'Registered Portal Accounts: Basic account profile credentials created when signing in to track enquiries on the website.',
        ],
      },
      {
        title: 'How We Use Your Information',
        paragraphs: [
          'Submitted information is used exclusively by authorized Zeal Pharmacure staff for responding to stockist and wholesale enquiries, sharing verified product dossiers or visual aids, reviewing job applications, and communicating order or dispatch updates.',
        ],
      },
      {
        title: 'No Third-Party Data Brokering',
        paragraphs: [
          'Zeal Pharmacure strictly does not sell, rent, trade, or lease personal contact details, mobile numbers, drug licence records, or candidate resumes to external marketing agencies or telemarketers.',
          'Information may only be shared with authorized internal departments, logistics/courier partners strictly for order delivery, or statutory authorities where mandated under applicable law.',
        ],
      },
      {
        title: 'Data Security & Retention',
        paragraphs: [
          'All website traffic and form submissions are protected over encrypted HTTPS/SSL transport, with role-based access controls inside our internal CRM so only authorized personnel handle enquiry or HR records.',
          'Records are retained only for as long as necessary to fulfill business, regulatory, accounting, or recruitment purposes.',
        ],
      },
      {
        title: 'Your Rights & Privacy Requests',
        paragraphs: [
          'You may request access to, correction of, or deletion of your personal contact or career application data at any time by contacting our Surat office using our official phone or email below.',
        ],
      },
    ],
    notice: {
      tone: 'green',
      title: 'Privacy Desk & Data Correction Requests',
      description:
        'For any questions regarding how your business or application data is processed, or to request deletion/correction of your records, reach out directly to our Surat corporate desk.',
      showDirectContacts: true,
    },
  },
  {
    key: 'disclaimer',
    path: '/disclaimer',
    title: 'Disclaimer',
    shortLabel: 'Disclaimer',
    badge: 'MEDICAL & REGULATORY NOTICE',
    subtitle:
      'Important disclosures regarding pharmaceutical product information, medical guidance, third-party manufacturing partnerships, and website accuracy.',
    effectiveLabel: 'Regulatory & Informational Notice',
    appliesTo: 'Healthcare Professionals, Buyers & Visitors',
    highlights: [
      'Informational business reference — not medical advice',
      'Always verify composition & dosage on physical pack',
      'Products sourced via WHO-GMP third-party partners',
    ],
    sections: [
      {
        title: 'No Medical or Clinical Advice',
        paragraphs: [
          'All product descriptions, therapeutic categories, compositions, and visual aids available on this website are provided strictly for informational, trade, and healthcare professional reference.',
          'Nothing on this website constitutes a medical prescription, diagnosis, clinical recommendation, or substitute for professional medical advice from a registered medical practitioner or qualified pharmacist.',
        ],
      },
      {
        title: 'Third-Party Manufacturing Disclosure',
        paragraphs: [
          'Zeal Pharmacure is a pharmaceutical marketing and wholesale distribution organization headquartered in Surat, Gujarat. All branded formulations are manufactured through qualified third-party pharmaceutical manufacturing partners.',
          'Manufacturing quality certifications such as WHO-GMP apply to verified manufacturing partner facilities and their respective approved products, while ISO 9001:2015 applies to Zeal Pharmacure’s certified quality management scope.',
        ],
      },
      {
        title: 'Product Details, MRP & Availability Accuracy',
        paragraphs: [
          'While we strive to keep formulations, compositions, pack sizes, stock status, and MRP values up to date across the catalog, packaging revisions, regulatory updates, and stock availability may change without prior notice.',
        ],
        bullets: [
          'Schedule H / prescription formulations must be dispensed strictly against a valid medical prescription and stocked only by appropriately licensed buyers.',
          'Always verify current composition, warnings, batch number, manufacturing/expiry dates, and MRP printed on the physical product carton/label before use or resale.',
        ],
      },
      {
        title: 'No Implied Exclusivity & External Links',
        paragraphs: [
          'Browsing product listings or submitting an enquiry form does not grant territorial exclusivity or commercial agency rights. Any external links (such as Google Maps or WhatsApp) are provided purely for convenience and are governed by their respective platform terms.',
        ],
      },
    ],
    notice: {
      tone: 'amber',
      title: 'Verification Before Commercial Procurement',
      description:
        'Trade buyers and healthcare institutions should confirm current batch specifications, regulatory documentation, and stock status directly with our team prior to placing an order.',
      showDirectContacts: true,
    },
  },
  {
    key: 'shipping',
    path: '/shipping-delivery-policy',
    title: 'Shipping & Delivery Policy',
    shortLabel: 'Shipping & Delivery Policy',
    badge: 'LOGISTICS & DISPATCH STANDARDS',
    subtitle:
      'Operational guidelines for order processing, storage handling, dispatch confirmation, and wholesale delivery across India from our Surat distribution hub.',
    effectiveLabel: 'Wholesale & Trade Logistics',
    appliesTo: 'Authorized Stockists, Distributors & Bulk Buyers',
    highlights: [
      'Centralized dispatch coordination from Surat, Gujarat',
      'Organized batch-wise & FEFO inventory handling',
      'Schedules confirmed per order before dispatch',
    ],
    sections: [
      {
        title: 'Order Verification & Approval',
        paragraphs: [
          'All wholesale, stockist, and bulk pharmaceutical orders are reviewed before dispatch to verify statutory business credentials (such as active Drug Sale Licence / GST details where applicable), stock availability, and agreed payment terms.',
        ],
      },
      {
        title: 'Storage, Packaging & Handling Standards',
        paragraphs: [
          'Inventory is managed from our centralized warehousing and distribution operations in Surat, Gujarat with structured batch tracking and First-Expired, First-Out (FEFO) stock rotation.',
          'Approved consignments are packed in protective outer cartons with invoice documentation and batch details so products remain intact during inter-city or inter-state transport.',
        ],
      },
      {
        title: 'Dispatch & Delivery Timelines',
        paragraphs: [
          'Zeal Pharmacure does not publish fixed blanket delivery guarantees because actual transit times vary based on operational factors:',
        ],
        bullets: [
          'Order confirmation and payment or approved credit clearance.',
          'Order volume, SKU availability, and batch allocation.',
          'Destination pin code, transport mode (surface courier, transport carrier, or regional logistics partner), and regional weather/transit conditions.',
        ],
      },
      {
        title: 'Tracking, Freight & Delivery Inspection',
        paragraphs: [
          'Confirmed dispatch schedules, docket/LR details, and applicable freight terms are communicated directly to the buyer by our Surat dispatch desk once the consignment is handed over to the carrier.',
          'Recipients are requested to inspect outer cartons for tampering, moisture damage, or quantity mismatch at the time of delivery and note any visible issues on the carrier receipt before signing.',
        ],
      },
    ],
    notice: {
      tone: 'purple',
      title: 'Confirming Your Dispatch Schedule',
      description:
        'Please coordinate with our Surat distribution and sales desk at order placement to receive the exact dispatch schedule and transport docket details for your consignment.',
      showDirectContacts: true,
    },
  },
  {
    key: 'returns',
    path: '/return-replacement-policy',
    title: 'Return / Replacement Policy',
    shortLabel: 'Return / Replacement Policy',
    badge: 'QUALITY & RETURN RESOLUTION',
    subtitle:
      'Transparent procedures for reporting transit damage, billing discrepancies, or product quality concerns and requesting authorized replacements.',
    effectiveLabel: 'Authorized Trade Returns Only',
    appliesTo: 'Stockists, Wholesalers & Institutional Buyers',
    highlights: [
      'Prompt batch & invoice-backed discrepancy review',
      'Written authorization required before returning stock',
      'Evaluated under drug safety & agreed order terms',
    ],
    sections: [
      {
        title: 'Eligible Return & Replacement Cases',
        paragraphs: [
          'Zeal Pharmacure reviews return or replacement requests from authorized buyers in the following verified scenarios:',
        ],
        bullets: [
          'Products received in damaged, leaked, or tampered condition during carrier transit.',
          'Wrong formulation, strength, or quantity supplied compared to the confirmed sales invoice.',
          'Verified product quality or batch-specific defect reported with supporting batch documentation.',
        ],
      },
      {
        title: 'Mandatory Information for Review',
        paragraphs: [
          'To ensure rapid verification and regulatory traceability, please share the following details promptly after receiving your consignment:',
        ],
        bullets: [
          'Sales Invoice Number and Invoice Date.',
          'Exact Product Brand Name, Pack Size, Batch Number, and Expiry Date.',
          'Quantity affected and clear photographs/videos showing the issue or carrier LR note.',
        ],
      },
      {
        title: 'Written Authorization Before Returning Goods',
        paragraphs: [
          'For pharmaceutical safety and compliance reasons, buyers must obtain written approval and dispatch instructions from our Surat operations desk before sending any stock back. Unsolicited returns without prior authorization may not be accepted.',
        ],
      },
      {
        title: 'Non-Returnable & Storage Conditions',
        paragraphs: [
          'Products that have been opened, altered, improperly stored after delivery (exposed to heat, humidity, or direct sunlight), or returned outside agreed commercial terms may not qualify for replacement.',
          'Any short-expiry or expiry-claim adjustments, if offered, are governed strictly by the written commercial agreement applicable to that stockist or order.',
        ],
      },
    ],
    notice: {
      tone: 'amber',
      title: 'Hold Stock Until Return Instructions Are Issued',
      description:
        'Please wait for written return/replacement confirmation from our team before dispatching any items back so batch traceability and credit/replacement resolution remain smooth.',
      showDirectContacts: true,
    },
  },
  {
    key: 'pharmacovigilance',
    path: '/pharmacovigilance',
    title: 'Pharmacovigilance & Safety Reporting',
    shortLabel: 'Pharmacovigilance',
    badge: 'PATIENT & PRODUCT SAFETY DESK',
    subtitle:
      'Committed to monitoring product quality, batch integrity, and Adverse Drug Reaction (ADR) reporting in alignment with Indian pharmacovigilance practices.',
    effectiveLabel: 'Safety Monitoring & ADR Desk',
    appliesTo: 'Doctors, Pharmacists, Stockists & Patients',
    highlights: [
      'Aligned with PvPI / CDSCO safety reporting principles',
      'Immediate escalation for batch or quality concerns',
      'Confidential handling of patient & clinical details',
    ],
    sections: [
      {
        title: 'Our Commitment to Product Safety',
        paragraphs: [
          'Patient safety and pharmaceutical quality integrity remain core priorities across Zeal Pharmacure’s product portfolio. We support transparent safety monitoring aligned with the Pharmacovigilance Programme of India (PvPI) and applicable guidelines of the Central Drugs Standard Control Organization (CDSCO).',
        ],
      },
      {
        title: 'What Should Be Reported',
        paragraphs: [
          'Healthcare professionals, registered pharmacists, stockists, distributors, and patients are encouraged to promptly report:',
        ],
        bullets: [
          'Any suspected Adverse Drug Reaction (ADR) or unexpected side effect occurring after using a Zeal Pharmacure product.',
          'Product quality concerns such as tablet breakage, leakage, discoloration, seal damage, or unusual odor.',
          'Labeling, batch printing, or packaging discrepancies observed on any unit or shipper carton.',
        ],
      },
      {
        title: 'Essential Reporting Details',
        paragraphs: [
          'To help our pharmacy and quality team coordinate effectively with the respective third-party manufacturing partner, please include as many of the following details as possible:',
        ],
        bullets: [
          'Product Details: Brand name, dosage form, batch number, manufacturing date, and expiry date.',
          'Event Description: Brief summary of the reaction or quality issue observed and date of occurrence.',
          'Patient & Reporter Context: Non-identifying age/gender (for clinical ADRs) and reporter contact information for follow-up.',
        ],
      },
      {
        title: 'Coordination & Confidential Evaluation',
        paragraphs: [
          'All reported safety or quality events are documented, reviewed with qualified pharmacy oversight, and escalated to the corresponding manufacturing quality team where required. Clinical and reporter details are handled with strict confidentiality.',
        ],
      },
    ],
    notice: {
      tone: 'red',
      title: 'Report an Adverse Event or Product Quality Concern',
      description:
        'If a doctor, pharmacist, distributor, or patient observes an adverse reaction or batch quality concern with any Zeal Pharmacure formulation, contact our safety desk immediately via phone or email.',
      showDirectContacts: true,
    },
  },
];

export const LEGAL_POLICY_BY_KEY: Record<PolicyKey, LegalPolicyConfig> = LEGAL_POLICIES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<PolicyKey, LegalPolicyConfig>
);
