import React, { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import type { IFaqItem } from '../types';
import { Breadcrumb, FaqAccordion, QuickCallbackStrip } from '../components/common';
import { PreFooterBanner } from '../components/layout/PreFooterBanner';
import { findPharmaGuide, PHARMA_GUIDES } from '../utils/pharmaGuidesCatalog.js';
import { buildFaqPageSchema, SITE_ORIGIN, usePageSeo } from '../utils/seoUtils';

const SITE_LOGO = `${SITE_ORIGIN}/favicon-192x192.png`;

export const GuidesPage: React.FC = () => {
  const { guideSlug } = useParams<{ guideSlug?: string }>();
  const isArticleMode = Boolean(guideSlug);
  const activeGuide = useMemo(
    () => (guideSlug ? findPharmaGuide(guideSlug) : null),
    [guideSlug]
  );

  const faqItems: IFaqItem[] = useMemo(() => {
    if (!activeGuide) return [];
    return activeGuide.faqs.map((faq, idx) => ({
      _id: `${activeGuide.slug}-faq-${idx}`,
      category: activeGuide.category,
      question: faq.q,
      answer: faq.a,
      order: idx,
      isActive: true,
    }));
  }, [activeGuide]);

  const structuredData = useMemo(() => {
    if (isArticleMode && activeGuide) {
      const canonical = `${SITE_ORIGIN}${activeGuide.routePath}`;
      const graph: Record<string, unknown>[] = [
        {
          '@type': 'Article',
          headline: activeGuide.h1,
          description: activeGuide.description,
          datePublished: activeGuide.publishedAt,
          dateModified: activeGuide.updatedAt,
          mainEntityOfPage: canonical,
          image: [SITE_LOGO],
          author: {
            '@type': 'Organization',
            name: 'Zeal Pharmacure',
            url: SITE_ORIGIN,
          },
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
            { '@type': 'ListItem', position: 3, name: activeGuide.badge, item: canonical },
          ],
        },
      ];
      const faqSchema = buildFaqPageSchema(faqItems);
      if (faqSchema) graph.push(faqSchema);
      return { '@context': 'https://schema.org', '@graph': graph };
    }

    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Pharmaceutical Product & Stockist Distribution Guides | Zeal Pharmacure',
      url: `${SITE_ORIGIN}/guides`,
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
  }, [isArticleMode, activeGuide, faqItems]);

  usePageSeo(
    isArticleMode && activeGuide
      ? {
          title: `${activeGuide.title} | Zeal Pharmacure`,
          description: activeGuide.description,
          keywords: activeGuide.keywords,
          canonicalPath: activeGuide.routePath,
          ogType: 'article',
          structuredData,
        }
      : {
          title: 'Pharma Guides & Wholesale Stockist Insights | Zeal Pharmacure',
          description:
            'Explore official pharmaceutical formulation guides, Drug License checklists, FEFO quality practices, and wholesale distribution insights from Zeal Pharmacure, Surat.',
          keywords:
            'Zeal Pharmacure Guides, Zealcovit Tablet Guide, Acebroz AC Guide, Pharma Stockist Gujarat License Guide',
          canonicalPath: '/guides',
          structuredData,
        }
  );

  if (isArticleMode && !activeGuide) {
    return <Navigate to="/guides" replace />;
  }

  if (isArticleMode && activeGuide) {
    const otherGuides = PHARMA_GUIDES.filter((g) => g.slug !== activeGuide.slug).slice(0, 4);

    return (
      <div className="zp-landing-page">
        <section className="zp-landing-hero">
          <div className="container">
            <Breadcrumb
              items={[
                { label: 'Home', href: '/' },
                { label: 'Pharma Guides', href: '/guides' },
                { label: activeGuide.badge },
              ]}
            />

            <div className="zp-landing-hero-badge">
              <BookOpen size={13} />
              <span>{activeGuide.category}</span>
            </div>

            <h1 className="zp-landing-hero-title">{activeGuide.h1}</h1>
            <p className="zp-landing-hero-desc">{activeGuide.intro}</p>

            <div className="zp-guide-meta-row">
              <span>
                <Calendar size={13} /> Updated {activeGuide.updatedAt}
              </span>
              <span>
                <Clock size={13} /> {activeGuide.readTime}
              </span>
            </div>
          </div>
        </section>

        <section className="zp-guide-body-sec">
          <div className="container">
            <div className="zp-guide-article-wrap">
              <article className="zp-guide-article-card">
                {activeGuide.sections.map((sec, idx) => (
                  <div key={idx} className="zp-guide-block">
                    <h2>{sec.heading}</h2>
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul>
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx}>
                            <CheckCircle2 size={15} className="zp-guide-check" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

                {activeGuide.relatedLinks.length > 0 && (
                  <div className="zp-guide-related-box">
                    <h3>Explore Related Formulations &amp; Stockist Desk</h3>
                    <div className="zp-guide-related-links">
                      {activeGuide.relatedLinks.map((lnk) => (
                        <Link key={lnk.to} to={lnk.to} className="zp-guide-related-btn">
                          <span>{lnk.label}</span>
                          <ArrowRight size={14} />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="zp-guide-back-row">
                  <Link to="/guides" className="zp-guide-back-link">
                    <ArrowLeft size={14} />
                    <span>All Pharma Guides</span>
                  </Link>
                </div>
              </article>

              {faqItems.length > 0 && (
                <div className="zp-guide-faq-wrap">
                  <FaqAccordion
                    faqs={faqItems}
                    title="Frequently Asked Questions"
                    subtitle="Quick reference answers for retail chemists and distribution partners"
                  />
                </div>
              )}

              <QuickCallbackStrip
                source="WEBSITE"
                heading="Need Wholesale PTR / PTS Pricing For These Formulations?"
                subheading="Leave your mobile number and our Surat business team will share batch availability & wholesale quotes."
              />

              <div className="zp-landing-siblings-sec" style={{ paddingBottom: '8px' }}>
                <h3 className="zp-landing-siblings-title">More Pharma Guides</h3>
                <div className="zp-landing-siblings-pills">
                  {otherGuides.map((g) => (
                    <Link key={g.slug} to={g.routePath} className="zp-landing-sibling-pill">
                      <BookOpen size={13} />
                      <span>{g.badge}: {g.category}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <PreFooterBanner />
      </div>
    );
  }

  return (
    <div className="zp-landing-page">
      <section className="zp-landing-hero">
        <div className="container">
          <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Pharma Guides' }]} />

          <div className="zp-landing-hero-badge">
            <Sparkles size={13} />
            <span>Zeal Pharmacure Knowledge Hub</span>
          </div>

          <h1 className="zp-landing-hero-title">
            Pharmaceutical Formulation &amp; Stockist Guides
          </h1>
          <p className="zp-landing-hero-desc">
            Detailed guides on flagship Zeal Pharmacure formulations, therapeutic segments, WHO-GMP &amp; FEFO storage quality, and authorized stockist onboarding across India.
          </p>
        </div>
      </section>

      <section className="zp-guide-body-sec">
        <div className="container">
          <div className="zp-guides-grid">
            {PHARMA_GUIDES.map((guide) => (
              <Link key={guide.slug} to={guide.routePath} className="zp-guide-hub-card">
                <div className="zp-guide-hub-top">
                  <span className="zp-guide-hub-badge">{guide.badge}</span>
                  <span className="zp-guide-hub-time">{guide.readTime}</span>
                </div>
                <h2 className="zp-guide-hub-title">{guide.h1}</h2>
                <p className="zp-guide-hub-desc">{guide.description}</p>
                <span className="zp-guide-hub-cta">
                  Read Guide <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: '28px' }}>
            <QuickCallbackStrip
              source="WEBSITE"
              heading="Want Wholesale Catalog & Distributor Margins?"
              subheading="Submit your mobile number — our Surat desk shares PTR/PTS price list directly on WhatsApp."
            />
          </div>
        </div>
      </section>

      <PreFooterBanner />
    </div>
  );
};
