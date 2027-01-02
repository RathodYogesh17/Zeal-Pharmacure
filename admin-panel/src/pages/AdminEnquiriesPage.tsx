import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Inbox, RefreshCw, Download, CheckCircle2, Building2, Briefcase, Layers, Pill, Phone, MapPin, Eye, Trash2 } from 'lucide-react';
import { enquiryService } from '../api/enquiryService';
import { careerService } from '../api/careerService';
import { AdminEnquiryDetailModal, EnquiryStatsCards, EnquiryCategoryTabs, EnquiryFilterToolbar, EnquiryTableRow, StatusChangeConfirmModal, isCareerLead, isStockistLead, isBulkLead, isSingleProductLead, isFollowUpDue, computeEnquiryStats, exportEnquiriesCSV, getStatusBadge, getTypeBadge } from '../components/enquiries';
import { appConfirm, TablePagination, filterByDateRange, type DateFilterType, ZealLoader } from '../components/common';
import type { IEnquiry, EnquiryStatus } from '../types';
import { useAdminEnquiriesQuery, useUpdateEnquiryStatusMutation } from '../hooks/queries/useEnquiriesQuery';

export { isCareerLead, isStockistLead, isBulkLead, isSingleProductLead } from '../components/enquiries';

export interface AdminEnquiriesPageProps {
  pageMode?: 'all' | 'product' | 'franchise' | 'career';
}

export const AdminEnquiriesPage: React.FC<AdminEnquiriesPageProps> = ({ pageMode = 'all' }) => {
  const { data: cachedEnquiries, isLoading: loadingEnquiries, isFetching, refetch } = useAdminEnquiriesQuery(pageMode);
  const updateStatusMutation = useUpdateEnquiryStatusMutation();

  const [urlSearchParams] = useSearchParams();
  const [enquiries, setEnquiries] = useState<IEnquiry[]>(() => cachedEnquiries || []);
  const [search, setSearch] = useState(() => urlSearchParams.get('search') || '');
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>(() => urlSearchParams.get('status') || 'ALL');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<DateFilterType>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<IEnquiry | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    enquiry: IEnquiry;
    newStatus: EnquiryStatus;
  } | null>(null);

  // Sync when query resolves or updates
  useEffect(() => {
    if (cachedEnquiries) {
      setEnquiries(cachedEnquiries);
    }
  }, [cachedEnquiries]);

  const loading = loadingEnquiries && enquiries.length === 0;

  // Reset tab and page when pageMode route changes
  useEffect(() => {
    setActiveCategoryTab('all');
    setCurrentPage(1);
  }, [pageMode]);

  // Base scope based on pageMode
  const scopedEnquiries = useMemo(() => {
    if (pageMode === 'product') {
      return enquiries.filter((e) => isSingleProductLead(e) || isBulkLead(e));
    }
    if (pageMode === 'franchise') {
      return enquiries.filter(isStockistLead);
    }
    if (pageMode === 'career') {
      return enquiries.filter(isCareerLead);
    }
    return enquiries;
  }, [enquiries, pageMode]);

  // Dynamic Global Stats computed within current pageMode scope
  const stats = useMemo(() => computeEnquiryStats(scopedEnquiries), [scopedEnquiries]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadEnquiries = () => {
    refetch();
  };

  const handleInitiateStatusChange = async (id: string, newStatus: EnquiryStatus) => {
    const target =
      enquiries.find((e) => e._id === id) || (selectedEnquiry?._id === id ? selectedEnquiry : null);
    if (!target) return;
    if (target.status === newStatus) return;
    setPendingStatusChange({ enquiry: target, newStatus });
  };

  const handleConfirmStatusChange = async (
    id: string,
    newStatus: EnquiryStatus,
    note?: string,
    customMessage?: string,
    nextFollowUpAt?: string
  ) => {
    setUpdatingId(id);
    try {
      const target = enquiries.find((e) => e._id === id) || selectedEnquiry;
      const isCandidate =
        target?.enquiryType === 'CAREER' ||
        target?.enquiryCategory === 'CAREER' ||
        Boolean(target?.positionAppliedFor);

      let updatedNotes = target?.internalNotes;
      let whatsAppDispatch: any = null;

      if (isCandidate) {
        const res: any = await careerService.adminUpdateApplicationStatus(
          id,
          newStatus,
          true,
          customMessage
        );
        whatsAppDispatch = res?.whatsAppDispatch;
      } else {
        const updated: any = await enquiryService.adminUpdateEnquiryStatus(
          id,
          newStatus,
          note,
          nextFollowUpAt,
          true,
          customMessage
        );
        updatedNotes = updated?.internalNotes || updatedNotes;
        whatsAppDispatch = updated?.whatsAppDispatch;
      }

      setEnquiries((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: newStatus, internalNotes: updatedNotes, ...(nextFollowUpAt ? { nextFollowUpAt } : {}) } : e))
      );
      if (selectedEnquiry && selectedEnquiry._id === id) {
        setSelectedEnquiry((prev) => (prev ? { ...prev, status: newStatus, internalNotes: updatedNotes } : null));
      }
      refetch();

      const clientName = target?.name || target?.fullName || 'Client';

      if (whatsAppDispatch?.directWhatsAppUrl) {
        window.open(whatsAppDispatch.directWhatsAppUrl, '_blank', 'noopener,noreferrer');
        showToast(`✅ Status updated to ${newStatus}! WhatsApp chat opened with pre-filled details.`);
      } else {
        showToast(`✅ Status updated to ${newStatus}`);
      }

      setPendingStatusChange(null);
    } catch (err: any) {
      console.error('Failed to update status:', err);
      showToast(err?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddNote = async (id: string, noteText: string) => {
    try {
      const target = enquiries.find((e) => e._id === id) || selectedEnquiry;
      const isCandidate =
        target?.enquiryType === 'CAREER' ||
        target?.enquiryCategory === 'CAREER' ||
        Boolean(target?.positionAppliedFor);

      let updatedInternalNotes: any[] = [];
      if (isCandidate) {
        const res = await careerService.adminAddApplicationNote(id, noteText);
        updatedInternalNotes = res?.internalNotes || [
          ...(target?.internalNotes || []),
          { note: noteText, addedBy: 'HR Admin', addedAt: new Date().toISOString() },
        ];
      } else {
        const updated = await enquiryService.adminAddEnquiryNote(id, noteText);
        updatedInternalNotes = updated?.internalNotes || [
          ...(target?.internalNotes || []),
          { note: noteText, addedBy: 'Sales Admin', addedAt: new Date().toISOString() },
        ];
      }

      setSelectedEnquiry((prev) => (prev && prev._id === id ? { ...prev, internalNotes: updatedInternalNotes } : prev));
      setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, internalNotes: updatedInternalNotes } : e)));
      showToast('Internal note saved successfully');
    } catch (err: any) {
      console.error('Failed to add note:', err);
      showToast(err?.message || 'Failed to add note');
    }
  };

  const handleDeleteEnquiry = async (id: string, name: string) => {
    const confirmed = await appConfirm({
      title: 'Delete Lead Enquiry',
      message: `Are you sure you want to delete lead enquiry from "${name}"? This action cannot be undone.`,
      confirmText: 'Delete Lead',
      tone: 'danger',
    });
    if (!confirmed) return;
    try {
      const target = enquiries.find((e) => e._id === id);
      if (target?.enquiryType === 'CAREER' || target?.enquiryCategory === 'CAREER') {
        await careerService.adminDeleteApplication(id);
      } else {
        await enquiryService.adminDeleteEnquiry(id);
      }
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
      if (selectedEnquiry && selectedEnquiry._id === id) {
        setSelectedEnquiry(null);
      }
      showToast(`Lead from "${name}" deleted`);
    } catch (err: any) {
      console.error('Failed to delete enquiry:', err);
      showToast('Failed to delete enquiry');
    }
  };

  // Extract unique states for filter
  const uniqueStates = useMemo(() => {
    const set = new Set<string>();
    scopedEnquiries.forEach((e) => {
      if (e.state && e.state.trim()) set.add(e.state.trim());
    });
    return Array.from(set).sort();
  }, [scopedEnquiries]);

  // Client-side filtering by search, category tab, status, and state
  const filtered = useMemo(() => {
    let result = scopedEnquiries;

    if (activeCategoryTab === 'followups_due') {
      result = [...result]
        .filter(isFollowUpDue)
        .sort((a, b) => new Date(a.nextFollowUpAt || 0).getTime() - new Date(b.nextFollowUpAt || 0).getTime());
    } else if (pageMode === 'product') {
      if (activeCategoryTab === 'single') {
        result = result.filter(isSingleProductLead);
      } else if (activeCategoryTab === 'bulk') {
        result = result.filter(isBulkLead);
      }
    } else if (pageMode === 'franchise') {
      if (activeCategoryTab === 'dl_verified') {
        result = result.filter((e) => Boolean(e.drugLicenseNumber || e.hasDrugLicense));
      } else if (activeCategoryTab === 'facility_ready') {
        result = result.filter((e) => Boolean(e.hasGodownFacility || e.hasTransportFacility));
      }
    } else if (pageMode === 'career') {
      if (activeCategoryTab === 'experienced') {
        result = result.filter((e) => Boolean(Number(e.totalExperienceYears) > 0));
      } else if (activeCategoryTab === 'freshers') {
        result = result.filter((e) => !e.totalExperienceYears || Number(e.totalExperienceYears) === 0);
      }
    } else {
      if (activeCategoryTab === 'franchise') {
        result = result.filter(isStockistLead);
      } else if (activeCategoryTab === 'product') {
        result = result.filter(isSingleProductLead);
      } else if (activeCategoryTab === 'bulk') {
        result = result.filter(isBulkLead);
      } else if (activeCategoryTab === 'career') {
        result = result.filter(isCareerLead);
      }
    }

    if (statusFilter !== 'ALL') {
      result = result.filter((e) => {
        if (statusFilter === 'NEW') return e.status === 'NEW' || (e.status as any) === 'PENDING';
        return e.status === statusFilter;
      });
    }

    if (stateFilter !== 'ALL') {
      result = result.filter((e) => e.state === stateFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((e) => {
        const name = (e.name || e.fullName || '').toLowerCase();
        const comp = (e.companyName || e.currentCompany || '').toLowerCase();
        const city = (e.city || '').toLowerCase();
        const dist = (e.district || e.territoryDistrict || '').toLowerCase();
        const state = (e.state || '').toLowerCase();
        const phone = (e.phone || '').toLowerCase();
        const email = (e.email || '').toLowerCase();
        const dl = (e.drugLicenseNumber || '').toLowerCase();
        const prod = typeof e.product === 'object' && e.product?.name ? e.product.name.toLowerCase() : '';
        const role = (e.positionAppliedFor || '').toLowerCase();

        return (
          name.includes(q) ||
          comp.includes(q) ||
          city.includes(q) ||
          dist.includes(q) ||
          state.includes(q) ||
          phone.includes(q) ||
          email.includes(q) ||
          dl.includes(q) ||
          prod.includes(q) ||
          role.includes(q)
        );
      });
    }

    return result;
  }, [scopedEnquiries, pageMode, activeCategoryTab, statusFilter, stateFilter, search]);

  // Date-wise filtering
  const dateFiltered = useMemo(() => {
    return filterByDateRange(filtered, (e) => e.createdAt, dateFilter);
  }, [filtered, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(dateFiltered.length / pageSize));
  const paginatedEnquiries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return dateFiltered.slice(start, start + pageSize);
  }, [dateFiltered, currentPage, pageSize]);

  const handleExportCSV = () => exportEnquiriesCSV(filtered, showToast);

  const hasActiveFilters = Boolean(
    search || statusFilter !== 'ALL' || stateFilter !== 'ALL' || dateFilter !== 'ALL' || activeCategoryTab !== 'all'
  );

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setStateFilter('ALL');
    setDateFilter('ALL');
    setActiveCategoryTab('all');
    setCurrentPage(1);
  };

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '24px' }}>
      {/* Toast Alert */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '24px',
            right: '24px',
            zIndex: 9999,
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '10px',
            fontSize: '13.5px',
            fontWeight: 600,
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            border: '1px solid #334155',
          }}
        >
          <CheckCircle2 size={18} style={{ color: '#10B981' }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div
        className="page-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
            {pageMode === 'product' && <>CRM &amp; Sales Pipeline &gt; <strong>Product Formulation &amp; Bulk Orders</strong></>}
            {pageMode === 'franchise' && <>CRM &amp; Sales Pipeline &gt; <strong>Stockist Distribution Network</strong></>}
            {pageMode === 'career' && <>Talent Pipeline &gt; <strong>Career Applications &amp; ATS</strong></>}
            {pageMode === 'all' && <>CRM &amp; Sales Pipeline &gt; <strong>Stockists Distribution &amp; Product Leads</strong></>}
          </div>
          <h1 className="admin-page-title" style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '10px' }}>
            {pageMode === 'product' && <><Pill size={22} style={{ color: '#059669', flexShrink: 0 }} /><span>Product Formulation &amp; Bulk Orders</span></>}
            {pageMode === 'franchise' && <><Building2 size={22} style={{ color: '#6828DC', flexShrink: 0 }} /><span>Stockist Distribution Network</span></>}
            {pageMode === 'career' && <><Briefcase size={22} style={{ color: '#4F46E5', flexShrink: 0 }} /><span>Career Applications &amp; Candidate ATS</span></>}
            {pageMode === 'all' && <><Layers size={22} style={{ color: '#6828DC', flexShrink: 0 }} /><span>B2B Lead Pipeline &amp; Inquiries</span></>}
          </h1>
          <p className="admin-hide-mobile admin-page-subtitle" style={{ fontSize: '13.5px', color: '#64748B', marginTop: '2px' }}>
            {pageMode === 'product' && 'Manage Single Formulation quotes and Institutional Multi-Item Wholesale Batch Orders.'}
            {pageMode === 'franchise' && 'Review exclusive district monopoly applications, drug license credentials & commercial logistics.'}
            {pageMode === 'career' && 'Track candidate job applications, qualification credentials, CTC expectations & resume downloads.'}
            {pageMode === 'all' && 'Track Stockists Distribution Network applications, territory requests, and bulk institutional formulation orders.'}
          </p>
        </div>

        <div className="header-actions-wrap" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={loadEnquiries}
            className="btn btn-secondary"
            title="Refresh Inquiries"
            style={{ borderRadius: '8px', padding: '9px 14px', fontSize: '13px' }}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="btn btn-primary"
            style={{ borderRadius: '8px', padding: '9px 18px', fontSize: '13px', fontWeight: 600 }}
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 1. KPI Stats Cards (Common Component) */}
      <EnquiryStatsCards
        pageMode={pageMode}
        stats={stats}
        activeCategoryTab={activeCategoryTab}
        onSelectTab={(tab) => {
          setActiveCategoryTab(tab);
          setCurrentPage(1);
        }}
      />

      {/* 2. Category Tabs (Common Component) */}
      <EnquiryCategoryTabs
        pageMode={pageMode}
        stats={stats}
        activeCategoryTab={activeCategoryTab}
        onSelectTab={(tab) => {
          setActiveCategoryTab(tab);
          setCurrentPage(1);
        }}
      />

      {/* 3. Filter & Search Toolbar (Common Component) */}
      <EnquiryFilterToolbar
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        dateFilter={dateFilter}
        onDateFilterChange={(val) => {
          setDateFilter(val);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(val) => {
          setStatusFilter(val);
          setCurrentPage(1);
        }}
        stateFilter={stateFilter}
        onStateFilterChange={(val) => {
          setStateFilter(val);
          setCurrentPage(1);
        }}
        uniqueStates={uniqueStates}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {/* 4. Enquiries Table */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1.5px solid #E2E8F0',
          overflow: 'hidden',
          boxShadow: '0 4px 14px rgba(15, 23, 42, 0.03)',
        }}
      >
        {/* Mobile Compact Lead Cards (<= 768px) */}
        <div className="admin-mobile-entity-list">
          {loading ? (
            <div style={{ padding: '24px 12px', textAlign: 'center' }}>
              <ZealLoader
                variant="inline"
                title="Loading Leads..."
                subtitle="Fetching enquiries & applications..."
                size="sm"
              />
            </div>
          ) : paginatedEnquiries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#94A3B8' }}>
              <Inbox size={30} style={{ color: '#CBD5E1', marginBottom: '8px' }} />
              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#475569' }}>
                No leads found matching your filters
              </div>
              <div style={{ fontSize: '12px', marginTop: '4px' }}>
                Try clearing search keywords or switching category tabs.
              </div>
            </div>
          ) : (
            paginatedEnquiries.map((item, idx) => {
              const name = item.name || item.fullName || 'Applicant';
              const statusMeta = getStatusBadge(item.status || 'NEW');
              const typeMeta = getTypeBadge(item.enquiryType || 'PRODUCT', item.enquiryCategory, item);
              const isCareer = isCareerLead(item);
              const isBulk = isBulkLead(item);
              const isStockist = isStockistLead(item);
              const singleProd = typeof item.product === 'object' && item.product !== null ? item.product : null;
              const phoneNum = item.phone || item.whatsappNumber || '';
              const locParts = [item.city || item.district || item.territoryDistrict, item.state].filter(Boolean);

              const summaryText = isCareer
                ? item.positionAppliedFor || 'Career Opening'
                : isBulk
                  ? `${item.products?.length || 0} Formulations Batch`
                  : singleProd?.name || item.territoryDistrict || item.preferredTerritory || 'Wholesale Enquiry';

              const detailChip = isCareer
                ? {
                    text: item.totalExperienceYears ? `${item.totalExperienceYears} Yrs Exp` : 'Fresher',
                    bg: '#EEF2FF',
                    color: '#4F46E5',
                  }
                : isStockist
                  ? {
                      text: item.drugLicenseNumber || item.hasDrugLicense || item.drugLicenseStatus === 'YES' ? 'DL Verified' : 'DL Pending',
                      bg: item.drugLicenseNumber || item.hasDrugLicense || item.drugLicenseStatus === 'YES' ? '#ECFDF5' : '#FFF7ED',
                      color: item.drugLicenseNumber || item.hasDrugLicense || item.drugLicenseStatus === 'YES' ? '#047857' : '#C2410C',
                    }
                  : item.quantity
                    ? {
                        text: `Qty: ${item.quantity} ${item.quantityUnit || ''}`.trim(),
                        bg: '#ECFDF5',
                        color: '#047857',
                      }
                    : null;

              return (
                <div key={item._id} className="admin-entity-mcard">
                  <div className="admin-entity-mcard-top">
                    <div
                      className="admin-entity-mcard-thumb"
                      style={{
                        background: typeMeta.bg,
                        color: typeMeta.color,
                        borderColor: typeMeta.border,
                        fontWeight: 800,
                        fontSize: '14px',
                      }}
                    >
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="admin-entity-mcard-title">{name}</div>
                      {item.companyName && (
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#6828DC', marginTop: '1px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.companyName}
                        </div>
                      )}
                      <div className="admin-entity-mcard-chips">
                        <span
                          className="admin-mchip-purple"
                          style={{ background: typeMeta.bg, color: typeMeta.color }}
                        >
                          {typeMeta.label}
                        </span>
                        <span
                          className="admin-mchip-indigo"
                          style={{ background: statusMeta.bg, color: statusMeta.color }}
                        >
                          {statusMeta.label}
                        </span>
                        {detailChip && (
                          <span
                            className="admin-mchip-purple"
                            style={{ background: detailChip.bg, color: detailChip.color }}
                          >
                            {detailChip.text}
                          </span>
                        )}
                      </div>
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 700, color: '#94A3B8', flexShrink: 0 }}>
                      #{(currentPage - 1) * pageSize + idx + 1}
                    </span>
                  </div>

                  <div className="admin-entity-mcard-slug" style={{ justifyContent: 'space-between', gap: '6px' }}>
                    <span style={{ fontWeight: 700, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
                      {summaryText}
                    </span>
                    {locParts.length > 0 && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', color: '#64748B', flexShrink: 0, maxWidth: '48%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <MapPin size={10} /> {locParts.join(', ')}
                      </span>
                    )}
                  </div>

                  <div className="admin-entity-mcard-ftr">
                    <div className="admin-entity-mcard-meta">
                      {phoneNum ? (
                        <a
                          href={`tel:${phoneNum}`}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#334155', fontWeight: 700, textDecoration: 'none' }}
                        >
                          <Phone size={11} style={{ color: '#6828DC' }} />
                          <span>{phoneNum}</span>
                        </a>
                      ) : (
                        <span>{item.email || 'No contact'}</span>
                      )}
                      {item.createdAt && (
                        <span>· {new Date(item.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                      )}
                    </div>
                    <div className="admin-entity-mcard-actions">
                      <button
                        type="button"
                        className="admin-maction-btn"
                        style={{ width: 'auto', padding: '0 9px', gap: '4px', fontSize: '11px', fontWeight: 700 }}
                        onClick={() => setSelectedEnquiry(item)}
                        title="View Lead Details"
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        className="admin-maction-btn danger"
                        onClick={() => handleDeleteEnquiry(item._id, name)}
                        disabled={updatingId === item._id}
                        title="Delete Lead"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="table-responsive admin-desktop-table-wrap">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1180px' }}>
            <thead>
              <tr>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', width: '50px' }}>#</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Applicant Profile</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Company &amp; Entity</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Type</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Target Product / Territory</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Drug License / GST</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Created / Updated Date</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Updated By</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>Pipeline Status</th>
                <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <ZealLoader
                  variant="table-row"
                  colSpan={10}
                  title="Loading Inquiries & Distribution Leads"
                  subtitle="Streaming verified customer enquiries and stockist applications..."
                  size="md"
                />
              ) : dateFiltered.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ padding: '56px', textAlign: 'center' }}>
                    <Inbox size={40} style={{ color: '#94A3B8', margin: '0 auto 12px' }} />
                    <p style={{ fontSize: '16px', fontWeight: 700, color: '#1E293B' }}>No inquiries found</p>
                    <p style={{ fontSize: '13.5px', color: '#64748B', marginTop: '4px' }}>
                      {search || statusFilter !== 'ALL' || stateFilter !== 'ALL' || dateFilter !== 'ALL'
                        ? 'Try clearing your active filters to see all recorded inquiries.'
                        : 'New B2B Stockist Distribution submissions and product queries from the website will appear here in real-time.'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedEnquiries.map((enq, index) => (
                  <EnquiryTableRow
                    key={enq._id || index}
                    enquiry={enq}
                    rowNumber={(currentPage - 1) * pageSize + index + 1}
                    updatingId={updatingId}
                    onStatusChange={handleInitiateStatusChange}
                    onView={setSelectedEnquiry}
                    onDelete={handleDeleteEnquiry}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Standardized Table Pagination */}
        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={dateFiltered.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Universal Dynamic Single Master Detail Modal */}
      <AdminEnquiryDetailModal
        enquiry={selectedEnquiry}
        onClose={() => setSelectedEnquiry(null)}
        onStatusChange={handleInitiateStatusChange}
        onAddNote={handleAddNote}
        onDelete={handleDeleteEnquiry}
      />

      {/* 1-Click Status Confirmation & WhatsApp Message Modal */}
      {pendingStatusChange && (
        <StatusChangeConfirmModal
          isOpen={Boolean(pendingStatusChange)}
          onClose={() => setPendingStatusChange(null)}
          enquiry={pendingStatusChange.enquiry}
          newStatus={pendingStatusChange.newStatus}
          onConfirm={handleConfirmStatusChange}
          isSubmitting={updatingId === pendingStatusChange.enquiry._id}
        />
      )}
    </div>
  );
};


