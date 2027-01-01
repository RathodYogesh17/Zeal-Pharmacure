import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  Inbox,
  Search,
  X,
  RefreshCw,
  Sparkles,
  Building2,
  ShieldCheck,
  Clock,
  TrendingUp,
  Handshake,
  Calculator,
  Truck,
  ArrowRight,
  MapPin,
  FileCheck,
} from 'lucide-react';
import { careerService } from '../api/careerService';
import type { IJobOpening } from '../types';
import { usePageSeo } from '../utils/seoUtils';
import {
  CareerHero,
  CareerJobListItem,
  CareerApplicationForm,
  CareerHiringProcess,
  CareerPerksBanner,
  CareerWorkflowSection,
} from '../components/career';
import { ThemedSelect } from '../components/common/ThemedSelect';
import { Pagination, SectionHeader, PageLoader } from '../components/common';
import { normalizeJobOpeningDisplay } from '../utils/pharmaUtils';

interface CareerCategoryDef {
  key: string;
  title: string;
  desc: string;
  keywords: string[];
  icon: React.ComponentType<{ size?: number; color?: string }>;
  accent: string;
  bg: string;
  border: string;
}

const CAREER_CATEGORIES: CareerCategoryDef[] = [
  {
    key: 'sales-marketing',
    title: 'Sales & Marketing',
    desc: 'Pharmaceutical product promotion and stockist relationship management.',
    keywords: ['sales', 'marketing', 'medical representative', 'mr', 'brand', 'promotion', 'field'],
    icon: TrendingUp,
    accent: '#7C3AED',
    bg: '#FAF5FF',
    border: '#DDD6FE',
  },
  {
    key: 'business-development',
    title: 'Business Development',
    desc: 'Distributor network expansion and new business partnerships.',
    keywords: ['business development', 'bd', 'expansion', 'area manager', 'regional', 'growth', 'territory'],
    icon: Handshake,
    accent: '#059669',
    bg: '#ECFDF5',
    border: '#A7F3D0',
  },
  {
    key: 'accounts-admin',
    title: 'Accounts & Administration',
    desc: 'Financial records, billing and administrative coordination.',
    keywords: ['account', 'admin', 'finance', 'billing', 'gst', 'hr', 'office', 'erp', 'clerk'],
    icon: Calculator,
    accent: '#6D28D9',
    bg: '#F5F3FF',
    border: '#C4B5FD',
  },
  {
    key: 'warehouse-logistics',
    title: 'Warehouse & Logistics',
    desc: 'Inventory, stock monitoring, dispatch and distribution coordination.',
    keywords: ['warehouse', 'logistics', 'dispatch', 'inventory', 'store', 'picker', 'packer', 'godown', 'purchase'],
    icon: Truck,
    accent: '#047857',
    bg: '#F0FDF4',
    border: '#BBF7D0',
  },
  {
    key: 'pharmacy-quality',
    title: 'Pharmacy & Quality Check',
    desc: 'Pharmaceutical documentation, product quality coordination and applicable regulatory compliance.',
    keywords: ['pharmacist', 'pharmacy', 'quality', 'regulatory', 'compliance', 'documentation', 'batch'],
    icon: FileCheck,
    accent: '#7C3AED',
    bg: '#FAF5FF',
    border: '#DDD6FE',
  },
];

const matchesCareerCategory = (job: IJobOpening, categoryKey: string): boolean => {
  const cat = CAREER_CATEGORIES.find((c) => c.key === categoryKey);
  if (!cat) return true;
  const text = `${job.title || ''} ${job.department || ''} ${job.description || ''}`.toLowerCase();
  return cat.keywords.some((kw) => text.includes(kw));
};

const matchesExperienceFilter = (expText: string, filterKey: string): boolean => {
  if (filterKey === 'ALL') return true;
  const text = (expText || '').toLowerCase();
  if (filterKey === '0-1') return text.includes('fresher') || text.includes('0');
  if (filterKey === '1-2') return text.includes('1') || text.includes('2');
  if (filterKey === '2-5') return text.includes('2') || text.includes('3') || text.includes('4') || text.includes('5');
  if (filterKey === '5+') return text.includes('5') || text.includes('6') || text.includes('7') || text.includes('8');
  return true;
};

export const CareerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState<IJobOpening[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedExperience, setSelectedExperience] = useState('ALL');
  const [selectedJobType, setSelectedJobType] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 5;

  const requestedPosition = searchParams.get('position') || searchParams.get('job') || '';

  usePageSeo({
    title: 'Careers | Build Your Career with Zeal Pharmacure, Surat',
    description:
      'Explore career opportunities at Zeal Pharmacure in Surat, Gujarat across pharmaceutical sales, marketing, pharmacy compliance, accounts, and warehouse logistics.',
    canonicalPath: '/career',
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const data = await careerService.getJobs();
      const deduped = new Map<string, IJobOpening>();
      for (const raw of data) {
        const normalized = normalizeJobOpeningDisplay(raw);
        const uniqueKey = normalized._id || (normalized.slug || normalized.title).trim().toLowerCase();
        if (!deduped.has(uniqueKey)) {
          deduped.set(uniqueKey, normalized);
        }
      }
      setJobs(Array.from(deduped.values()));
    } catch (err) {
      console.warn('Failed to fetch jobs', err);
    } finally {
      setLoading(false);
    }
  };

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept, selectedCategory, selectedExperience, selectedJobType, selectedLocation]);

  const departmentOptions = useMemo(() => {
    const depts = Array.from(new Set(jobs.map((j) => j.department).filter(Boolean)));
    return [
      { value: 'ALL', label: 'All Departments' },
      ...depts.map((d) => ({ value: d, label: d })),
    ];
  }, [jobs]);

  // Extract unique departments dynamically from active database jobs
  const departmentsList = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach((j) => {
      if (j.department) set.add(j.department);
    });
    return ['ALL', ...Array.from(set)];
  }, [jobs]);

  const locationOptions = useMemo(() => {
    const locs = Array.from(new Set(jobs.map((j) => j.location).filter(Boolean)));
    return [
      { value: 'ALL', label: 'All Locations' },
      ...locs.map((l) => ({ value: l, label: l })),
    ];
  }, [jobs]);

  const experienceFilterOptions = [
    { value: 'ALL', label: 'All Experience Levels' },
    { value: '0-1', label: 'Fresher / 0–1 Year' },
    { value: '1-2', label: '1–2 Years' },
    { value: '2-5', label: '2–5 Years' },
    { value: '5+', label: '5+ Years' },
  ];

  const jobTypeOptions = [
    { value: 'ALL', label: 'All Employment Types' },
    { value: 'FULL_TIME', label: 'Full Time' },
    { value: 'PART_TIME', label: 'Part Time' },
    { value: 'CONTRACT', label: 'Contract' },
    { value: 'INTERNSHIP', label: 'Internship' },
  ];

  const initialApplicationJob = useMemo(() => {
    const reqLower = requestedPosition.trim().toLowerCase();
    if (reqLower) {
      return jobs.find((j) => (j.title || '').toLowerCase().includes(reqLower));
    }
    return jobs.find((j) => (j.title || '').toLowerCase() === 'pharmacist') || jobs[0];
  }, [jobs, requestedPosition]);

  // Filtered jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      if (selectedCategory !== 'ALL' && !matchesCareerCategory(j, selectedCategory)) {
        return false;
      }
      if (selectedDept !== 'ALL' && j.department !== selectedDept) {
        return false;
      }
      if (!matchesExperienceFilter(j.experienceRequired || '', selectedExperience)) {
        return false;
      }
      if (selectedJobType !== 'ALL' && j.jobType !== selectedJobType) {
        return false;
      }
      if (selectedLocation !== 'ALL' && j.location !== selectedLocation) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = j.title?.toLowerCase().includes(q);
        const matchesDept = j.department?.toLowerCase().includes(q);
        const matchesLoc = j.location?.toLowerCase().includes(q);
        const matchesDesc = j.description?.toLowerCase().includes(q);
        const matchesReq = j.requirements?.some((r) => r.toLowerCase().includes(q));
        const matchesResp = j.responsibilities?.some((r) => r.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDept && !matchesLoc && !matchesDesc && !matchesReq && !matchesResp) {
          return false;
        }
      }
      return true;
    });
  }, [jobs, selectedCategory, selectedDept, selectedExperience, selectedJobType, selectedLocation, searchQuery]);

  // Paginated 5 jobs per page
  const totalPages = Math.ceil(filteredJobs.length / PAGE_SIZE) || 1;
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredJobs.slice(start, start + PAGE_SIZE);
  }, [filteredJobs, currentPage, PAGE_SIZE]);

  const hasActiveFilters = Boolean(
    searchQuery ||
    selectedDept !== 'ALL' ||
    selectedCategory !== 'ALL' ||
    selectedExperience !== 'ALL' ||
    selectedJobType !== 'ALL' ||
    selectedLocation !== 'ALL'
  );

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedDept('ALL');
    setSelectedCategory('ALL');
    setSelectedExperience('ALL');
    setSelectedJobType('ALL');
    setSelectedLocation('ALL');
    setCurrentPage(1);
  };

  const handleSelectCategory = (key: string) => {
    setSelectedCategory((prev) => (prev === key ? 'ALL' : key));
    const el = document.getElementById('openings');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div style={{ background: '#FAFAFC', minHeight: '100vh' }}>
      {/* 1. Hero Header Banner */}
      <CareerHero totalJobs={jobs.length} />

      {/* 2. Career Categories Section */}
      <section className="zp-career-pathways-section" style={{ padding: '56px 0 44px', background: '#FAFAFC' }}>
        <div className="container">
          <SectionHeader
            badge="Career Pathways"
            badgeIcon={<Briefcase size={13} />}
            title="Explore Career Opportunities"
            subtitle="Choose a function to view verified openings at Zeal Pharmacure or submit your resume for upcoming roles."
            className="zp-section-header"
            style={{ marginBottom: '28px' }}
          />

          <div
            className="zp-mobile-hscroll"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
              gap: '18px',
            }}
          >
            {CAREER_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const matchCount = jobs.filter((j) => matchesCareerCategory(j, cat.key)).length;
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  className="zp-career-pathway-card"
                  onClick={() => handleSelectCategory(cat.key)}
                  style={{
                    textAlign: 'left',
                    background: '#FFFFFF',
                    borderRadius: '20px',
                    border: isSelected ? `2px solid ${cat.accent}` : '1.5px solid #E2E8F0',
                    padding: '22px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '14px',
                    height: '100%',
                    cursor: 'pointer',
                    boxShadow: isSelected
                      ? '0 10px 28px rgba(124, 58, 237, 0.14)'
                      : '0 2px 10px rgba(15, 23, 42, 0.03)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div
                        className="zp-career-pathway-icon"
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '12px',
                          background: cat.bg,
                          border: `1px solid ${cat.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon size={21} color={cat.accent} />
                      </div>
                      {matchCount > 0 ? (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 800,
                            color: '#047857',
                            background: '#ECFDF5',
                            border: '1px solid #A7F3D0',
                            padding: '3px 9px',
                            borderRadius: '999px',
                          }}
                        >
                          {matchCount} {matchCount === 1 ? 'Opening' : 'Openings'}
                        </span>
                      ) : (
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 700,
                            color: '#64748B',
                            background: '#F1F5F9',
                            border: '1px solid #E2E8F0',
                            padding: '3px 9px',
                            borderRadius: '999px',
                          }}
                        >
                          Career Track
                        </span>
                      )}
                    </div>
                    <h3
                      className="zp-career-pathway-title"
                      style={{
                        fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                        fontSize: '16.5px',
                        fontWeight: 800,
                        color: '#0F172A',
                        margin: '0 0 6px 0',
                      }}
                    >
                      {cat.title}
                    </h3>
                    <p className="zp-career-pathway-desc" style={{ fontSize: '13px', color: '#64748B', lineHeight: 1.5, margin: 0 }}>
                      {cat.desc}
                    </p>
                  </div>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '12px',
                      fontWeight: 800,
                      color: cat.accent,
                    }}
                  >
                    <span>
                      {isSelected
                        ? 'Filter Applied (Click to Reset)'
                        : matchCount > 0
                          ? 'View Openings'
                          : 'View Roles / Submit CV'}
                    </span>
                    <ArrowRight size={13} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Catalog Controls Bar */}
      <section
        className="zp-career-controls-section"
        style={{
          background: '#FFFFFF',
          borderBottom: '1.5px solid #E2E8F0',
          padding: '20px 0',
          boxShadow: '0 4px 20px rgba(15, 23, 42, 0.03)',
        }}
      >
        <div className="container">
          {/* Top Search & Filter Bar */}
          <div
            className="zp-career-controls-top"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '14px',
            }}
          >
            {/* Search Input Box */}
            <div className="zp-career-search-wrap" style={{ position: 'relative', flex: '0 1 320px', minWidth: '240px', width: '100%' }}>
              <Search
                size={18}
                color="#7C3AED"
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                placeholder="Search by job title or keyword (e.g. Pharmacist, Billing)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '11px 40px 11px 42px',
                  borderRadius: '12px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '13.5px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  background: '#F8FAFC',
                  transition: 'all 0.2s ease',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#7C3AED';
                  e.target.style.background = '#FFFFFF';
                  e.target.style.boxShadow = '0 0 0 3px rgba(124, 58, 237, 0.12)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#CBD5E1';
                  e.target.style.background = '#F8FAFC';
                  e.target.style.boxShadow = 'none';
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                  title="Clear Search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Responsive Multi-Filter Row */}
            <div className="zp-career-filter-grid" style={{ flex: '1 1 560px', minWidth: 0, alignItems: 'center' }}>
              <ThemedSelect
                value={selectedDept}
                onChange={(val) => setSelectedDept(val)}
                options={departmentOptions}
                placeholder="Department"
              />

              <ThemedSelect
                value={selectedExperience}
                onChange={(val) => setSelectedExperience(val)}
                options={experienceFilterOptions}
                placeholder="Experience"
              />

              <ThemedSelect
                value={selectedJobType}
                onChange={(val) => setSelectedJobType(val)}
                options={jobTypeOptions}
                placeholder="Employment Type"
              />

              <ThemedSelect
                value={selectedLocation}
                onChange={(val) => setSelectedLocation(val)}
                options={locationOptions}
                placeholder="Location"
              />
            </div>
          </div>

          {/* Active Department Quick Pills (when departments exist) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div
              className="zp-career-location-pill"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '4px',
                scrollbarWidth: 'none',
              }}
            >
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', marginRight: '4px' }}>
                Departments:
              </span>
              {departmentsList.map((dept) => {
                const isSelected = selectedDept === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setSelectedDept(dept)}
                    style={{
                      padding: '7px 16px',
                      borderRadius: '999px',
                      fontSize: '12.5px',
                      fontWeight: isSelected ? 800 : 600,
                      whiteSpace: 'nowrap',
                      border: isSelected ? '1.5px solid #7C3AED' : '1px solid #E2E8F0',
                      background: isSelected ? '#7C3AED' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : '#475569',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: isSelected ? '0 4px 12px rgba(124, 58, 237, 0.25)' : 'none',
                    }}
                  >
                    {dept === 'ALL' ? 'All Roles' : dept}
                  </button>
                );
              })}
            </div>

            <div className="zp-career-row2-right" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexShrink: 0, marginLeft: 'auto' }}>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="zp-career-clear-btn"
                  style={{
                    background: '#FEF2F2',
                    border: '1px solid #FECACA',
                    borderRadius: '999px',
                    padding: '7px 14px',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#DC2626',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <RefreshCw size={12} />
                  <span>Clear All Filters</span>
                </button>
              )}

              <div
                className="zp-career-location-pill"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#F1F5F9',
                  border: '1px solid #E2E8F0',
                  borderRadius: '10px',
                  padding: '7px 12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#334155',
                  whiteSpace: 'nowrap',
                }}
              >
                <MapPin size={14} style={{ color: '#7C3AED', flexShrink: 0 }} />
                <span>Surat, Gujarat, India</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Main Job Vacancies List Section */}
      <div id="openings" className="container zp-career-openings-wrap" style={{ padding: '52px 24px 56px' }}>
        {/* Section Header */}
        <SectionHeader
          badge="Current Openings Catalog"
          badgeIcon={<Briefcase size={13} />}
          title={`Available Job Positions (${filteredJobs.length})`}
          titleStyle={{ fontWeight: 900 }}
          subtitle="Click any position to review full responsibilities & submit your application."
          className="zp-career-openings-hdr"
          style={{ marginBottom: '36px' }}
        />

        {/* Loading State */}
        {loading ? (
          <PageLoader
            title="Loading verified openings..."
            subtitle="Fetching active career opportunities at Zeal Pharmacure"
            icon={<Briefcase size={26} color="#7C3AED" />}
            padding="60px 24px"
          />
        ) : filteredJobs.length === 0 ? (
          /* Empty State - Rich Themed Card with Generous Breathing Room */
          <div
            style={{
              background: 'linear-gradient(180deg, #FFFFFF 0%, #FAF5FF 100%)',
              borderRadius: '28px',
              border: '1.5px solid #EDE9FE',
              padding: 'clamp(48px, 6vw, 68px) clamp(24px, 4vw, 48px)',
              textAlign: 'center',
              boxShadow: '0 20px 45px -12px rgba(124, 58, 237, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)',
              maxWidth: '820px',
              margin: '0 auto',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Subtle Top-Center Ambient Purple Glow */}
            <div
              className="zp-career-location-pill"
              style={{
                position: 'absolute',
                top: '-40px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '320px',
                height: '180px',
                background: 'radial-gradient(circle, rgba(124, 58, 237, 0.12) 0%, transparent 70%)',
                pointerEvents: 'none',
              }}
            />

            {/* Pill Badge */}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#F5F3FF',
                border: '1px solid #DDD6FE',
                padding: '5px 14px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 800,
                color: 'var(--zp-primary, #7C3AED)',
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                marginBottom: '22px',
                fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
              }}
            >
              <Sparkles size={12} />
              <span>Recruitment Portal</span>
            </span>

            {/* Glowing Icon Aura Tile */}
            <div
              className="zp-career-location-pill"
              style={{
                width: '96px',
                height: '96px',
                borderRadius: '28px',
                background: 'linear-gradient(135deg, #FAF5FF 0%, #EDE9FE 60%, #DDD6FE 100%)',
                border: '1.5px solid #C4B5FD',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                color: 'var(--zp-primary, #7C3AED)',
                boxShadow: '0 14px 32px -6px rgba(124, 58, 237, 0.22)',
              }}
            >
              <Inbox size={48} strokeWidth={1.6} />
            </div>

            <h3
              style={{
                fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
                fontSize: 'clamp(22px, 2.8vw, 26px)',
                fontWeight: 900,
                color: '#0F172A',
                letterSpacing: '-0.5px',
                margin: '0 0 10px 0',
              }}
            >
              {jobs.length === 0
                ? 'No Active Openings Published Currently'
                : 'No Matching Job Openings Found'}
            </h3>

            {jobs.length === 0 ? (
              <div style={{ marginBottom: '20px' }}>
                <p
                  style={{
                    fontFamily: 'var(--font-body, "Plus Jakarta Sans", sans-serif)',
                    color: '#64748B',
                    fontSize: '14.5px',
                    lineHeight: 1.6,
                    maxWidth: '540px',
                    margin: '0 auto 20px',
                  }}
                >
                  There are no active openings published right now. Submit your resume below for future opportunities across Sales &amp; Marketing, Business Development, Accounts &amp; Administration, or Warehouse &amp; Logistics.
                </p>
                <a
                  href="#apply-resume"
                  className="zp-btn-primary"
                  style={{ textDecoration: 'none', padding: '11px 24px', fontSize: '13.5px' }}
                >
                  <span>Submit Your Resume</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            ) : (
              <>
                <p style={{ color: '#64748B', fontSize: '14.5px', lineHeight: 1.6, maxWidth: '500px', margin: '0 auto 24px' }}>
                  Try clearing your search query or department filters to see other available openings.
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="btn btn-secondary"
                    style={{ borderRadius: '12px', padding: '10px 20px', fontWeight: 700 }}
                  >
                    Clear All Filters
                  </button>
                </div>
              </>
            )}

            {/* Bottom Highlights Row */}
            <div
              className="zp-career-location-pill"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                flexWrap: 'wrap',
                paddingTop: '22px',
                borderTop: '1px solid #EDE9FE',
                marginTop: '8px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#475569',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '6px 14px',
                  borderRadius: '999px',
                }}
              >
                <Building2 size={13} style={{ color: '#7C3AED' }} />
                <span>Surat, Gujarat Operations</span>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#475569',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '6px 14px',
                  borderRadius: '999px',
                }}
              >
                <ShieldCheck size={13} style={{ color: '#059669' }} />
                <span>Verified Direct Hiring</span>
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#475569',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  padding: '6px 14px',
                  borderRadius: '999px',
                }}
              >
                <Clock size={13} style={{ color: '#F59E0B' }} />
                <span>Real-Time Status Updates</span>
              </div>
            </div>
          </div>
        ) : (
          /* List Type View of Vacancies (Matching Products Page List Type) */
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              {paginatedJobs.map((job) => (
                <CareerJobListItem key={job._id} job={job} />
              ))}
            </div>

            {/* Shared Pagination Component */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              scrollToId="openings"
            />
          </div>
        )}

        {/* Resume Submission Section (For General / Future Opportunities) */}
        <section id="apply-resume" className="zp-career-resume-section" style={{ marginTop: '56px' }}>
          <div style={{ maxWidth: '760px', margin: '0 auto' }}>
            <SectionHeader
              badge="Talent Pool"
              badgeIcon={<Sparkles size={13} />}
              title="Submit Your Resume"
              subtitle="Apply for an open role or share your CV with our HR team in Surat for upcoming opportunities."
              className="zp-career-openings-hdr"
              style={{ marginBottom: '24px' }}
            />
            <CareerApplicationForm
              jobs={jobs}
              selectedJobId={initialApplicationJob?._id}
              selectedJobTitle={initialApplicationJob?.title}
            />
          </div>
        </section>

        {/* 5. Full Width Perks & Culture Banner with Balanced Top & Bottom Spacing */}
        <div className="zp-career-perks-wrap" style={{ marginTop: '56px', marginBottom: '0' }}>
          <CareerPerksBanner />
        </div>
      </div>

      {/* 6. Operational Workflow & Departments */}
      <CareerWorkflowSection />

      {/* 7. 5-Step Transparent Hiring Process */}
      <CareerHiringProcess />
    </div>
  );
};
